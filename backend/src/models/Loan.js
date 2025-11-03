const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Loan = sequelize.define('Loan', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    purpose: {
      type: DataTypes.STRING,
      allowNull: false
    },
    duration: {
      type: DataTypes.INTEGER, // in months
      allowNull: false
    },
    interestRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'disbursed', 'completed'),
      defaultValue: 'pending'
    },
    disbursementDate: DataTypes.DATE,
    nextPaymentDate: DataTypes.DATE,
    totalPayable: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    monthlyPayment: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    paidAmount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    guarantorsRequired: {
      type: DataTypes.INTEGER,
      defaultValue: 2
    },
    guarantorsConfirmed: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    }
  }, {
    timestamps: true,
    paranoid: true // Soft deletes
  });

  return Loan;
};