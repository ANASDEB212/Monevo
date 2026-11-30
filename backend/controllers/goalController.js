const Goal = require('../models/Goal');
const { isValidAmount } = require('../utils/sanitize');

const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user._id }).sort('-createdAt');
    res.json({ success: true, goals });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch goals.' });
  }
};

const createGoal = async (req, res) => {
  const { name, targetAmount, savedAmount, deadline, color } = req.body;
  if (!name || !String(name).trim() || !isValidAmount(targetAmount)) {
    return res.status(400).json({ success: false, message: 'Name and a target amount greater than 0 are required.' });
  }
  const saved = savedAmount === undefined || savedAmount === '' ? 0 : parseFloat(savedAmount);
  if (!isFinite(saved) || saved < 0) {
    return res.status(400).json({ success: false, message: 'Saved amount must be 0 or more.' });
  }
  try {
    const goal = await Goal.create({
      userId: req.user._id,
      name: String(name).trim(),
      targetAmount: parseFloat(targetAmount),
      savedAmount: saved,
      deadline: deadline ? new Date(deadline) : null,
      color: color || undefined,
    });
    res.status(201).json({ success: true, goal });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({ success: false, message: 'Failed to create goal.' });
  }
};

const updateGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    const { name, targetAmount, savedAmount, deadline, color } = req.body;
    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ success: false, message: 'Name cannot be empty.' });
      goal.name = String(name).trim();
    }
    if (targetAmount !== undefined) {
      if (!isValidAmount(targetAmount)) return res.status(400).json({ success: false, message: 'Invalid target amount.' });
      goal.targetAmount = parseFloat(targetAmount);
    }
    if (savedAmount !== undefined) {
      const s = parseFloat(savedAmount);
      if (!isFinite(s) || s < 0) return res.status(400).json({ success: false, message: 'Invalid saved amount.' });
      goal.savedAmount = s;
    }
    if (deadline !== undefined) goal.deadline = deadline ? new Date(deadline) : null;
    if (color) goal.color = color;
    await goal.save();
    res.json({ success: true, goal });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update goal.' });
  }
};

const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    res.json({ success: true, message: 'Goal deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete goal.' });
  }
};

// amount may be negative (withdraw); savedAmount is clamped at >= 0
const contribute = async (req, res) => {
  const amount = parseFloat(req.body.amount);
  if (!isFinite(amount) || amount === 0) {
    return res.status(400).json({ success: false, message: 'Enter a non-zero amount.' });
  }
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    goal.savedAmount = Math.max(0, Math.round((goal.savedAmount + amount) * 100) / 100);
    await goal.save();
    res.json({ success: true, goal });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update goal.' });
  }
};

module.exports = { getGoals, createGoal, updateGoal, deleteGoal, contribute };
