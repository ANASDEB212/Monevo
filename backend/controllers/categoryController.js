const User = require('../models/User');

const MAX_CATEGORIES = 40;
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const getCategories = async (req, res) => {
  res.json({ success: true, categories: req.user.customCategories || [] });
};

const createCategory = async (req, res) => {
  const name = String(req.body.name || '').trim();
  const { type } = req.body;
  const color = COLOR_RE.test(req.body.color || '') ? req.body.color : '#94a3b8';

  if (!name || name.length > 30) {
    return res.status(400).json({ success: false, message: 'Category name is required (max 30 characters).' });
  }
  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({ success: false, message: 'Type must be income or expense.' });
  }
  const list = req.user.customCategories || [];
  if (list.length >= MAX_CATEGORIES) {
    return res.status(400).json({ success: false, message: `You can have at most ${MAX_CATEGORIES} custom categories.` });
  }
  if (list.some((c) => c.type === type && c.name.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ success: false, message: 'This category already exists.' });
  }
  try {
    req.user.customCategories.push({ name, type, color });
    await req.user.save();
    const created = req.user.customCategories[req.user.customCategories.length - 1];
    res.status(201).json({ success: true, category: created, categories: req.user.customCategories });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const cat = req.user.customCategories.id(req.params.id);
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' });
    cat.deleteOne();
    await req.user.save();
    res.json({ success: true, categories: req.user.customCategories });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete category.' });
  }
};

module.exports = { getCategories, createCategory, deleteCategory };
