const express = require('express');
const { check } = require('express-validator');
const { authorize, adminOnly } = require('../middleware/auth');
const { getLoanById, getLoans, createLoan, updateLoan, deleteLoan } = require('../controllers/loans');

const router = express.Router();

// Get all loans (admin only)
router.get('/admin', authorize, adminOnly, getLoans);

// Get user's loans
router.get('/my', authorize, getLoans);

// Get specific loan
router.get('/:id', authorize, getLoanById);

// Create new loan
router.post('/',
  authorize,
  [
    check('amount').isNumeric().withMessage('Amount must be a number'),
    check('purpose').notEmpty().withMessage('Purpose is required'),
    check('duration').isInt({ min: 1 }).withMessage('Duration must be at least 1 month')
  ],
  createLoan
);

// Update loan status (admin only)
router.patch('/:id',
  authorize,
  adminOnly,
  [
    check('status').isIn(['pending', 'approved', 'rejected', 'disbursed', 'completed'])
      .withMessage('Invalid status')
  ],
  updateLoan
);

// Delete loan (admin only)
router.delete('/:id', authorize, adminOnly, deleteLoan);

module.exports = router;