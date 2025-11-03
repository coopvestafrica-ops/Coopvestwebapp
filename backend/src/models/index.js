const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'coopvest',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Import models
const User = require('./User')(sequelize);
const Loan = require('./Loan')(sequelize);
const Saving = require('./Saving')(sequelize);
const Wallet = require('./Wallet')(sequelize);
const Transaction = require('./Transaction')(sequelize);
const Guarantor = require('./Guarantor')(sequelize);
const Referral = require('./Referral')(sequelize);

// Define relationships
User.hasMany(Loan);
Loan.belongsTo(User);

User.hasMany(Saving);
Saving.belongsTo(User);

User.hasOne(Wallet);
Wallet.belongsTo(User);

User.hasMany(Transaction);
Transaction.belongsTo(User);

Loan.hasMany(Guarantor);
Guarantor.belongsTo(Loan);
Guarantor.belongsTo(User, { as: 'guarantor' });

User.hasMany(Referral, { as: 'referrer' });
Referral.belongsTo(User, { as: 'referrer' });
Referral.belongsTo(User, { as: 'referred' });

module.exports = {
  sequelize,
  User,
  Loan,
  Saving,
  Wallet,
  Transaction,
  Guarantor,
  Referral
};