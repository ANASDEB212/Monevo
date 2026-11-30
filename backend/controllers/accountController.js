const mongoose = require('mongoose');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Transfer = require('../models/Transfer');
const Recurring = require('../models/Recurring');
const { isValidAmount } = require('../utils/sanitize');

const TYPES = ['cash', 'bank', 'card', 'savings', 'other'];
const round2 = (n) => Math.round(n * 100) / 100;

const getAccounts = async (req, res) => {
  try {
    const userId = req.user._id;
    const [accounts, txAgg, outAgg, inAgg] = await Promise.all([
      Account.find({ userId }).sort('createdAt'),
      Transaction.aggregate([
        { $match: { userId, account: { $ne: null } } },
        { $group: { _id: { account: '$account', type: '$type' }, total: { $sum: '$amount' } } },
      ]),
      Transfer.aggregate([{ $match: { userId } }, { $group: { _id: '$from', total: { $sum: '$amount' } } }]),
      Transfer.aggregate([{ $match: { userId } }, { $group: { _id: '$to', total: { $sum: '$amount' } } }]),
    ]);

    const delta = {};
    const add = (id, v) => { delta[String(id)] = (delta[String(id)] || 0) + v; };
    txAgg.forEach((r) => add(r._id.account, r._id.type === 'income' ? r.total : -r.total));
    outAgg.forEach((r) => add(r._id, -r.total));
    inAgg.forEach((r) => add(r._id, r.total));

    res.json({
      success: true,
      accounts: accounts.map((a) => ({
        ...a.toObject(),
        balance: round2(a.initialBalance + (delta[String(a._id)] || 0)),
      })),
    });
  } catch (error) {
    console.error('Get accounts error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch accounts.' });
  }
};

const createAccount = async (req, res) => {
  const { name, type, initialBalance, color } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Account name is required.' });
  }
  if (type !== undefined && !TYPES.includes(type)) {
    return res.status(400).json({ success: false, message: 'Invalid account type.' });
  }
  const initial = initialBalance === undefined || initialBalance === '' ? 0 : parseFloat(initialBalance);
  if (!isFinite(initial)) return res.status(400).json({ success: false, message: 'Invalid initial balance.' });
  try {
    const account = await Account.create({
      userId: req.user._id,
      name: String(name).trim(),
      type: type || 'bank',
      initialBalance: initial,
      color: color || undefined,
    });
    res.status(201).json({ success: true, account: { ...account.toObject(), balance: initial } });
  } catch (error) {
    console.error('Create account error:', error);
    res.status(500).json({ success: false, message: 'Failed to create account.' });
  }
};

const updateAccount = async (req, res) => {
  try {
    const account = await Account.findOne({ _id: req.params.id, userId: req.user._id });
    if (!account) return res.status(404).json({ success: false, message: 'Account not found.' });
    const { name, type, initialBalance, color } = req.body;
    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ success: false, message: 'Name cannot be empty.' });
      account.name = String(name).trim();
    }
    if (type !== undefined) {
      if (!TYPES.includes(type)) return res.status(400).json({ success: false, message: 'Invalid account type.' });
      account.type = type;
    }
    if (initialBalance !== undefined) {
      const v = parseFloat(initialBalance);
      if (!isFinite(v)) return res.status(400).json({ success: false, message: 'Invalid initial balance.' });
      account.initialBalance = v;
    }
    if (color) account.color = color;
    await account.save();
    res.json({ success: true, account });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update account.' });
  }
};

// Deleting an account: its transactions are kept (account set to null), recurring rules are
// detached, and transfers to/from this account are DELETED.
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    const account = await Account.findOneAndDelete({ _id: req.params.id, userId });
    if (!account) return res.status(404).json({ success: false, message: 'Account not found.' });
    await Promise.all([
      Transaction.updateMany({ userId, account: account._id }, { $set: { account: null } }),
      Recurring.updateMany({ userId, account: account._id }, { $set: { account: null } }),
      Transfer.deleteMany({ userId, $or: [{ from: account._id }, { to: account._id }] }),
    ]);
    res.json({ success: true, message: 'Account deleted.' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete account.' });
  }
};

const createTransfer = async (req, res) => {
  const { from, to, amount, date, note } = req.body;
  if (!mongoose.isValidObjectId(from) || !mongoose.isValidObjectId(to) || String(from) === String(to)) {
    return res.status(400).json({ success: false, message: 'Choose two different accounts.' });
  }
  if (!isValidAmount(amount)) {
    return res.status(400).json({ success: false, message: 'Amount must be greater than 0.' });
  }
  try {
    const count = await Account.countDocuments({ _id: { $in: [from, to] }, userId: req.user._id });
    if (count !== 2) return res.status(404).json({ success: false, message: 'Account not found.' });
    const transfer = await Transfer.create({
      userId: req.user._id,
      from,
      to,
      amount: parseFloat(amount),
      date: date ? new Date(date) : new Date(),
      note: String(note || '').slice(0, 200),
    });
    res.status(201).json({ success: true, transfer });
  } catch (error) {
    console.error('Transfer error:', error);
    res.status(500).json({ success: false, message: 'Failed to create transfer.' });
  }
};

const getTransfers = async (req, res) => {
  try {
    const transfers = await Transfer.find({ userId: req.user._id }).sort('-date').limit(50);
    res.json({ success: true, transfers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch transfers.' });
  }
};

module.exports = { getAccounts, createAccount, updateAccount, deleteAccount, createTransfer, getTransfers };
