const express = require('express');
const router = express.Router();
const {
  getAccounts, createAccount, updateAccount, deleteAccount, createTransfer, getTransfers,
} = require('../controllers/accountController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
// static paths before '/:id'
router.post('/transfer', createTransfer);
router.get('/transfers', getTransfers);
router.route('/').get(getAccounts).post(createAccount);
router.route('/:id').put(updateAccount).delete(deleteAccount);

module.exports = router;
