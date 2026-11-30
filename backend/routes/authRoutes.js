const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  signup, login, getMe, updateProfile, changePassword,
  forgotPassword, resetPassword, verifyEmail, resendVerification,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const limiter = (max) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts. Please try again later.' },
  });

const authLimiter = limiter(30); // all auth routes
const strictLimiter = limiter(10); // login / forgot / reset

// Validation rules
const signupValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Public (unauthenticated) routes get the auth limiter; logged-in routes only the global one
router.post('/signup', authLimiter, signupValidation, signup);
router.post('/login', authLimiter, strictLimiter, loginValidation, login);
router.post('/forgot-password', authLimiter, strictLimiter, forgotPassword);
router.post('/reset-password/:token', authLimiter, strictLimiter, resetPassword);
router.get('/verify-email/:token', authLimiter, verifyEmail);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);
router.post('/resend-verification', protect, resendVerification);

module.exports = router;
