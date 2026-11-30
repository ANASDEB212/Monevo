const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Recurring = require('../models/Recurring');
const Goal = require('../models/Goal');
const Account = require('../models/Account');
const Transfer = require('../models/Transfer');
const { isValidCurrency, isValidLanguage } = require('../utils/constants');
const { getRate } = require('../utils/rates');
const { createToken, hashToken } = require('../utils/tokens');
const { sendVerificationEmail, sendResetEmail } = require('../utils/mailer');
const { processRecurring } = require('../services/recurringProcessor');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// Format user response (never expose password)
const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  currency: user.currency,
  monthlyBudget: user.monthlyBudget,
  language: user.language || 'en',
  emailVerified: Boolean(user.emailVerified),
  customCategories: (user.customCategories || []).map((c) => ({
    _id: c._id,
    name: c.name,
    type: c.type,
    color: c.color,
  })),
  createdAt: user.createdAt,
});

// @route   POST /api/auth/signup
// @desc    Register new user
// @access  Public
const signup = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { name, email, password } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Create user
    const verify = createToken();
    const user = await User.create({ name, email, password, verifyTokenHash: verify.hash });
    const token = generateToken(user._id);
    sendVerificationEmail(user, verify.token); // fire and forget (never throws)

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: 'Server error during signup.' });
  }
};

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    // Find user and explicitly include password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id);
    processRecurring(user._id).catch(() => {});

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// @route   GET /api/auth/me
// @desc    Get current logged-in user
// @access  Private
const getMe = async (req, res) => {
  processRecurring(req.user._id).catch(() => {});
  res.json({ success: true, user: formatUser(req.user) });
};

// Multiply amount fields of all the user's data by `rate` (rounded to 2 decimals)
const mul = (field, rate) => ({ $set: { [field]: { $round: [{ $multiply: [`$${field}`, rate] }, 2] } } });

const convertUserAmounts = async (userId, rate) => {
  const byUser = { userId };
  await Promise.all([
    Transaction.updateMany(byUser, [mul('amount', rate)]),
    Budget.updateMany(byUser, [mul('limit', rate)]),
    Recurring.updateMany(byUser, [mul('amount', rate)]),
    Goal.updateMany(byUser, [mul('targetAmount', rate), mul('savedAmount', rate)]),
    Account.updateMany(byUser, [mul('initialBalance', rate)]),
    Transfer.updateMany(byUser, [mul('amount', rate)]), // keeps account balances consistent
  ]);
};

// @route   PUT /api/auth/profile
// @desc    Update user profile (only provided fields are changed)
// @access  Private
const updateProfile = async (req, res) => {
  const { name, currency, monthlyBudget, language, convertAmounts } = req.body;
  const update = {};

  if (name !== undefined) {
    if (!String(name).trim() || String(name).trim().length > 50) {
      return res.status(400).json({ success: false, message: 'Name is required (max 50 characters).' });
    }
    update.name = String(name).trim();
  }
  if (monthlyBudget !== undefined && monthlyBudget !== '') {
    const b = parseFloat(monthlyBudget);
    if (!isFinite(b) || b < 0) {
      return res.status(400).json({ success: false, message: 'Monthly budget must be 0 or more.' });
    }
    update.monthlyBudget = b;
  }
  if (language !== undefined) {
    if (!isValidLanguage(language)) {
      return res.status(400).json({ success: false, message: 'Unsupported language.' });
    }
    update.language = language;
  }

  try {
    if (currency !== undefined) {
      if (!isValidCurrency(currency)) {
        return res.status(400).json({ success: false, message: 'Unsupported currency.' });
      }
      const old = req.user.currency || 'USD';
      if (currency !== old) {
        if (convertAmounts === true) {
          let rate;
          try {
            rate = await getRate(old, currency);
          } catch (err) {
            // Nothing has been changed yet
            return res.status(502).json({
              success: false,
              message: err.message || 'Exchange rates are currently unavailable.',
            });
          }
          await convertUserAmounts(req.user._id, rate);
          const budget = update.monthlyBudget !== undefined ? update.monthlyBudget : req.user.monthlyBudget;
          // an explicitly provided monthlyBudget is assumed to already be in the new currency
          update.monthlyBudget =
            update.monthlyBudget !== undefined ? budget : Math.round(budget * rate * 100) / 100;
        }
        update.currency = currency;
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true });
    res.json({ success: true, user: formatUser(user) });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

// @route   PUT /api/auth/password
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Current password and a new password of at least 6 characters are required.',
    });
  }
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated.' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Failed to update password.' });
  }
};

const GENERIC_FORGOT = 'If an account exists for this email, a reset link has been sent.';

// @route   POST /api/auth/forgot-password  (public, always generic response)
const forgotPassword = async (req, res) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const user = email ? await User.findOne({ email }) : null;
    if (user) {
      const { token, hash } = createToken();
      user.resetTokenHash = hash;
      user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      await sendResetEmail(user, token);
    }
  } catch (error) {
    console.error('Forgot password error:', error);
  }
  res.json({ success: true, message: GENERIC_FORGOT });
};

// @route   POST /api/auth/reset-password/:token  (public)
const resetPassword = async (req, res) => {
  const { password } = req.body;
  if (!password || String(password).length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
  }
  try {
    const user = await User.findOne({
      resetTokenHash: hashToken(req.params.token),
      resetTokenExpires: { $gt: new Date() },
    }).select('+password +resetTokenHash +resetTokenExpires');
    if (!user) {
      return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired.' });
    }
    user.password = password;
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
};

// @route   GET /api/auth/verify-email/:token  (public)
const verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({ verifyTokenHash: hashToken(req.params.token) }).select('+verifyTokenHash');
    if (!user) {
      return res.status(400).json({ success: false, message: 'Verification link is invalid or already used.' });
    }
    user.emailVerified = true;
    user.verifyTokenHash = undefined;
    await user.save();
    res.json({ success: true, message: 'Email verified successfully.' });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ success: false, message: 'Failed to verify email.' });
  }
};

// @route   POST /api/auth/resend-verification
const resendVerification = async (req, res) => {
  try {
    if (req.user.emailVerified) {
      return res.json({ success: true, message: 'Your email is already verified.' });
    }
    const { token, hash } = createToken();
    await User.updateOne({ _id: req.user._id }, { verifyTokenHash: hash });
    await sendVerificationEmail(req.user, token);
    res.json({ success: true, message: 'Verification email sent.' });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ success: false, message: 'Failed to send verification email.' });
  }
};

module.exports = {
  signup, login, getMe, updateProfile, changePassword,
  forgotPassword, resetPassword, verifyEmail, resendVerification,
};
