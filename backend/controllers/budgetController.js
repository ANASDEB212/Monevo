const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

const getBudgets = async (req, res) => {
  try {
    const now = new Date();
    const month = req.query.month ? parseInt(req.query.month, 10) - 1 : now.getMonth();
    const year = req.query.year ? parseInt(req.query.year, 10) : now.getFullYear();
    if (isNaN(month) || isNaN(year) || month < 0 || month > 11) {
      return res.status(400).json({ success: false, message: 'Invalid month or year.' });
    }
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0, 23, 59, 59, 999);

    const [budgets, spentAgg] = await Promise.all([
      Budget.find({ userId: req.user._id }).sort('category'),
      Transaction.aggregate([
        { $match: { userId: req.user._id, type: 'expense', date: { $gte: start, $lte: end } } },
        { $group: { _id: '$category', spent: { $sum: '$amount' } } },
      ]),
    ]);
    const spentMap = Object.fromEntries(spentAgg.map((s) => [s._id, s.spent]));

    res.json({
      success: true,
      budgets: budgets.map((b) => {
        const spent = Math.round((spentMap[b.category] || 0) * 100) / 100;
        return {
          _id: b._id,
          category: b.category,
          limit: b.limit,
          spent,
          percent: b.limit > 0 ? Math.round((spent / b.limit) * 1000) / 10 : 0,
        };
      }),
    });
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch budgets.' });
  }
};

const upsertBudget = async (req, res) => {
  const category = String(req.body.category || '').trim();
  const limit = parseFloat(req.body.limit);
  if (!category || !isFinite(limit) || limit <= 0) {
    return res.status(400).json({ success: false, message: 'Category and a limit greater than 0 are required.' });
  }
  try {
    const existing = await Budget.findOne({ userId: req.user._id, category });
    if (existing) {
      existing.limit = limit;
      await existing.save();
      return res.json({ success: true, budget: existing });
    }
    const budget = await Budget.create({ userId: req.user._id, category, limit });
    res.status(201).json({ success: true, budget });
  } catch (error) {
    console.error('Upsert budget error:', error);
    res.status(500).json({ success: false, message: 'Failed to save budget.' });
  }
};

const deleteBudget = async (req, res) => {
  try {
    const b = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!b) return res.status(404).json({ success: false, message: 'Budget not found.' });
    res.json({ success: true, message: 'Budget deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete budget.' });
  }
};

module.exports = { getBudgets, upsertBudget, deleteBudget };
