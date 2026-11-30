const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: [true, 'Transaction type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Description cannot exceed 200 characters'],
    },
    tags: { type: [String], default: [] },
    notes: { type: String, default: '', maxlength: 500 },
    receipt: { type: String, default: '' },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', default: null },
    recurringId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recurring', default: null },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for efficient queries
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1 });
transactionSchema.index({ userId: 1, account: 1 });
transactionSchema.index({ userId: 1, tags: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
