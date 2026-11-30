const mongoose = require('mongoose');

const recurringSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '', maxlength: 200 },
    frequency: { type: String, enum: ['weekly', 'monthly', 'yearly'], required: true },
    startDate: { type: Date, required: true },
    nextDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    active: { type: Boolean, default: true },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', default: null },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);
recurringSchema.index({ active: 1, nextDate: 1 });

module.exports = mongoose.model('Recurring', recurringSchema);
