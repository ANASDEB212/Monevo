const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never return password in queries by default
    },
    currency: {
      type: String,
      default: 'USD',
    },
    monthlyBudget: {
      type: Number,
      default: 0,
    },
    avatar: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      enum: ['en', 'fr', 'ar'],
      default: 'en',
    },
    emailVerified: { type: Boolean, default: false },
    customCategories: [
      {
        name: { type: String, required: true, trim: true, maxlength: 30 },
        type: { type: String, enum: ['income', 'expense'], required: true },
        color: { type: String, default: '#94a3b8' },
      },
    ],
    verifyTokenHash: { type: String, select: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
