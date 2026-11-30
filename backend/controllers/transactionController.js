const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const { sanitizeTags, sanitizeNotes, validateReceipt, isValidAmount } = require('../utils/sanitize');

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Build the Mongo filter shared by list + export
const buildFilter = (req) => {
  const { type, category, startDate, endDate, search, tag, account } = req.query;
  const filter = { userId: req.user._id };

  if (type && ['income', 'expense'].includes(type)) filter.type = type;
  if (category) filter.category = { $regex: escapeRegex(category), $options: 'i' };
  if (tag) filter.tags = String(tag).trim().toLowerCase();
  if (account && mongoose.isValidObjectId(account)) filter.account = account;

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate + 'T23:59:59');
  }

  if (search) {
    const rx = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ description: rx }, { category: rx }, { notes: rx }, { tags: rx }];
  }
  return filter;
};

const ALLOWED_SORT = ['date', '-date', 'amount', '-amount', 'createdAt', '-createdAt'];

// @route   GET /api/transactions
const getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20, sort = '-date' } = req.query;
    const filter = buildFilter(req);
    const pageN = Math.max(1, parseInt(page) || 1);
    const limitN = Math.min(100, Math.max(1, parseInt(limit) || 20));
    const skip = (pageN - 1) * limitN;

    const [transactions, totalCount] = await Promise.all([
      Transaction.find(filter)
        .sort(ALLOWED_SORT.includes(sort) ? sort : '-date')
        .skip(skip)
        .limit(limitN),
      Transaction.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: transactions.length,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limitN),
      currentPage: pageN,
      transactions,
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch transactions.' });
  }
};

// @route   GET /api/transactions/export  (same filters, no pagination, max 10000, no receipts)
const exportTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find(buildFilter(req))
      .select('-receipt')
      .sort('-date')
      .limit(10000)
      .lean();
    res.json({ success: true, count: transactions.length, transactions });
  } catch (error) {
    console.error('Export transactions error:', error);
    res.status(500).json({ success: false, message: 'Failed to export transactions.' });
  }
};

const checkAccount = async (userId, accountId) => {
  if (!accountId) return true;
  if (!mongoose.isValidObjectId(accountId)) return false;
  return Boolean(await Account.exists({ _id: accountId, userId }));
};

// @route   POST /api/transactions
const createTransaction = async (req, res) => {
  const { type, amount, category, description, date, tags, notes, receipt, account } = req.body;

  if (!['income', 'expense'].includes(type) || !isValidAmount(amount) || !category) {
    return res.status(400).json({
      success: false,
      message: 'Valid type, amount (> 0), and category are required.',
    });
  }

  try {
    const data = {
      userId: req.user._id,
      type,
      amount: parseFloat(amount),
      category,
      description: description || '',
      tags: sanitizeTags(tags),
      notes: sanitizeNotes(notes),
      date: date ? new Date(date) : new Date(),
    };

    if (receipt) {
      const r = validateReceipt(receipt);
      if (!r.ok) return res.status(400).json({ success: false, message: r.error });
      data.receipt = r.value;
    }
    if (account) {
      if (!(await checkAccount(req.user._id, account))) {
        return res.status(400).json({ success: false, message: 'Invalid account.' });
      }
      data.account = account;
    }

    const transaction = await Transaction.create(data);
    res.status(201).json({ success: true, transaction });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ success: false, message: 'Failed to create transaction.' });
  }
};

// @route   PUT /api/transactions/:id
const updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id, // Ensure user owns this transaction
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    const { type, amount, category, description, date, tags, notes, receipt, account } = req.body;

    if (type !== undefined) {
      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({ success: false, message: 'Invalid transaction type.' });
      }
      transaction.type = type;
    }
    if (amount !== undefined) {
      if (!isValidAmount(amount)) {
        return res.status(400).json({ success: false, message: 'Amount must be greater than 0.' });
      }
      transaction.amount = parseFloat(amount);
    }
    if (category) transaction.category = category;
    if (description !== undefined) transaction.description = description;
    if (date) transaction.date = new Date(date);
    if (tags !== undefined) transaction.tags = sanitizeTags(tags);
    if (notes !== undefined) transaction.notes = sanitizeNotes(notes);

    if (receipt !== undefined) {
      if (receipt === null || receipt === '') {
        transaction.receipt = '';
      } else {
        const r = validateReceipt(receipt);
        if (!r.ok) return res.status(400).json({ success: false, message: r.error });
        transaction.receipt = r.value;
      }
    }
    if (account !== undefined) {
      if (!(await checkAccount(req.user._id, account))) {
        return res.status(400).json({ success: false, message: 'Invalid account.' });
      }
      transaction.account = account || null;
    }

    await transaction.save();
    res.json({ success: true, transaction });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ success: false, message: 'Failed to update transaction.' });
  }
};

// @route   DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }
    res.json({ success: true, message: 'Transaction deleted.' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete transaction.' });
  }
};

module.exports = { getTransactions, exportTransactions, createTransaction, updateTransaction, deleteTransaction };
