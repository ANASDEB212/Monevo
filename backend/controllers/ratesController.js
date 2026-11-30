const { getRates, getRate } = require('../utils/rates');
const { isValidCurrency } = require('../utils/constants');

const base = (c, fallback) => String(c || fallback || 'USD').toUpperCase();

const fail = (res, err) =>
  res.status(err.status || 502).json({ success: false, message: err.message || 'Exchange rates unavailable.' });

const getAllRates = async (req, res) => {
  const b = base(req.query.base, req.user.currency);
  if (!isValidCurrency(b)) return res.status(400).json({ success: false, message: 'Unsupported base currency.' });
  try {
    const { base: realBase, rates, updatedAt } = await getRates(b);
    res.json({ success: true, base: b, resolvedBase: realBase, rates, updatedAt });
  } catch (err) {
    fail(res, err);
  }
};

const convertAmount = async (req, res) => {
  const from = base(req.query.from);
  const to = base(req.query.to);
  const amount = parseFloat(req.query.amount ?? 1);
  if (!isValidCurrency(from) || !isValidCurrency(to) || !isFinite(amount)) {
    return res.status(400).json({ success: false, message: 'Valid from, to and amount are required.' });
  }
  try {
    const rate = await getRate(from, to);
    res.json({ success: true, from, to, amount, rate, result: Math.round(amount * rate * 100) / 100 });
  } catch (err) {
    fail(res, err);
  }
};

module.exports = { getAllRates, convertAmount };
