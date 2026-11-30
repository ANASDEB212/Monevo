const Recurring = require('../models/Recurring');
const Account = require('../models/Account');
const { processRecurring } = require('../services/recurringProcessor');
const { sanitizeTags, isValidAmount } = require('../utils/sanitize');

const FREQ = ['weekly', 'monthly', 'yearly'];

const ownsAccount = async (userId, accountId) => {
  if (!accountId) return true;
  return Boolean(await Account.exists({ _id: accountId, userId }));
};

const getRecurring = async (req, res) => {
  try {
    await processRecurring(req.user._id);
    const recurring = await Recurring.find({ userId: req.user._id }).sort('nextDate');
    res.json({ success: true, recurring });
  } catch (error) {
    console.error('Get recurring error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch recurring transactions.' });
  }
};

const createRecurring = async (req, res) => {
  const { type, amount, category, description, frequency, startDate, endDate, account, tags } = req.body;
  if (!['income', 'expense'].includes(type) || !isValidAmount(amount) || !category || !FREQ.includes(frequency)) {
    return res.status(400).json({
      success: false,
      message: 'Valid type, amount, category and frequency (weekly/monthly/yearly) are required.',
    });
  }
  const start = startDate ? new Date(startDate) : new Date();
  if (isNaN(start)) return res.status(400).json({ success: false, message: 'Invalid start date.' });
  const end = endDate ? new Date(endDate) : null;
  if (end && isNaN(end)) return res.status(400).json({ success: false, message: 'Invalid end date.' });

  try {
    if (!(await ownsAccount(req.user._id, account))) {
      return res.status(400).json({ success: false, message: 'Invalid account.' });
    }
    const rec = await Recurring.create({
      userId: req.user._id,
      type,
      amount: parseFloat(amount),
      category,
      description: description || '',
      frequency,
      startDate: start,
      nextDate: start,
      endDate: end,
      account: account || null,
      tags: sanitizeTags(tags),
    });
    await processRecurring(req.user._id); // backfill if start date is in the past
    const fresh = await Recurring.findById(rec._id);
    res.status(201).json({ success: true, recurring: fresh });
  } catch (error) {
    console.error('Create recurring error:', error);
    res.status(500).json({ success: false, message: 'Failed to create recurring transaction.' });
  }
};

const updateRecurring = async (req, res) => {
  try {
    const rec = await Recurring.findOne({ _id: req.params.id, userId: req.user._id });
    if (!rec) return res.status(404).json({ success: false, message: 'Recurring transaction not found.' });

    const { type, amount, category, description, frequency, endDate, active, account, tags } = req.body;
    if (type !== undefined) {
      if (!['income', 'expense'].includes(type)) return res.status(400).json({ success: false, message: 'Invalid type.' });
      rec.type = type;
    }
    if (amount !== undefined) {
      if (!isValidAmount(amount)) return res.status(400).json({ success: false, message: 'Invalid amount.' });
      rec.amount = parseFloat(amount);
    }
    if (category) rec.category = category;
    if (description !== undefined) rec.description = description;
    if (frequency !== undefined) {
      if (!FREQ.includes(frequency)) return res.status(400).json({ success: false, message: 'Invalid frequency.' });
      rec.frequency = frequency;
    }
    if (endDate !== undefined) rec.endDate = endDate ? new Date(endDate) : null;
    if (active !== undefined) rec.active = Boolean(active);
    if (tags !== undefined) rec.tags = sanitizeTags(tags);
    if (account !== undefined) {
      if (!(await ownsAccount(req.user._id, account))) {
        return res.status(400).json({ success: false, message: 'Invalid account.' });
      }
      rec.account = account || null;
    }
    await rec.save();
    res.json({ success: true, recurring: rec });
  } catch (error) {
    console.error('Update recurring error:', error);
    res.status(500).json({ success: false, message: 'Failed to update recurring transaction.' });
  }
};

const deleteRecurring = async (req, res) => {
  try {
    const rec = await Recurring.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!rec) return res.status(404).json({ success: false, message: 'Recurring transaction not found.' });
    res.json({ success: true, message: 'Recurring transaction deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete recurring transaction.' });
  }
};

module.exports = { getRecurring, createRecurring, updateRecurring, deleteRecurring };
