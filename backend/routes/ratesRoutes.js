const express = require('express');
const router = express.Router();
const { getAllRates, convertAmount } = require('../controllers/ratesController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getAllRates);
router.get('/convert', convertAmount);

module.exports = router;
