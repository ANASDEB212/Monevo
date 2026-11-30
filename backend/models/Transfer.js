const mongoose = require('mongoose');

const transferSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    amount: { type: Number, required: true, min: 0.01 },
    date: { type: Date, default: Date.now },
    note: { type: String, default: '', maxlength: 200 },
  },
  { timestamps: true }
);
transferSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Transfer', transferSchema);
