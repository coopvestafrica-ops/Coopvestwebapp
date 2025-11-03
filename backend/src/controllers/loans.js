const { Loan, User, Guarantor } = require('../models');
const { validationResult } = require('express-validator');
const { calculateLoanTerms } = require('../utils/loanCalculator');

// Get all loans (admin) or user's loans
exports.getLoans = async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const loans = await Loan.findAll({
      where,
      include: [
        {
          model: User,
          attributes: ['firstName', 'lastName', 'email']
        },
        {
          model: Guarantor,
          include: [{
            model: User,
            as: 'guarantor',
            attributes: ['firstName', 'lastName', 'email']
          }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      data: loans,
      meta: {
        totalCount: loans.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get specific loan
exports.getLoanById = async (req, res) => {
  try {
    const loan = await Loan.findOne({
      where: {
        id: req.params.id,
        ...(req.user.role !== 'admin' && { userId: req.user.id })
      },
      include: [
        {
          model: User,
          attributes: ['firstName', 'lastName', 'email']
        },
        {
          model: Guarantor,
          include: [{
            model: User,
            as: 'guarantor',
            attributes: ['firstName', 'lastName', 'email']
          }]
        }
      ]
    });

    if (!loan) {
      return res.status(404).json({ error: 'Loan not found' });
    }

    res.json(loan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new loan
exports.createLoan = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, purpose, duration } = req.body;
    const { monthlyPayment, totalPayable, interestRate } = calculateLoanTerms(amount, duration);

    const loan = await Loan.create({
      userId: req.user.id,
      amount,
      purpose,
      duration,
      interestRate,
      totalPayable,
      monthlyPayment,
      status: 'pending'
    });

    res.status(201).json(loan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update loan status
exports.updateLoan = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status } = req.body;
    const loan = await Loan.findByPk(req.params.id);

    if (!loan) {
      return res.status(404).json({ error: 'Loan not found' });
    }

    if (status === 'approved' && loan.guarantorsConfirmed < loan.guarantorsRequired) {
      return res.status(400).json({ error: 'Not enough guarantors confirmed' });
    }

    if (status === 'disbursed') {
      loan.disbursementDate = new Date();
      loan.nextPaymentDate = new Date();
      loan.nextPaymentDate.setMonth(loan.nextPaymentDate.getMonth() + 1);
    }

    loan.status = status;
    await loan.save();

    res.json(loan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete loan
exports.deleteLoan = async (req, res) => {
  try {
    const loan = await Loan.findByPk(req.params.id);
    
    if (!loan) {
      return res.status(404).json({ error: 'Loan not found' });
    }

    if (loan.status !== 'pending') {
      return res.status(400).json({ error: 'Can only delete pending loans' });
    }

    await loan.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};