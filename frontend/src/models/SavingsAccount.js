class SavingsAccount {
  constructor({
    id,
    userId,
    balance,
    interestRate,
    lastInterestCalculation,
    accountType,
    status,
    minimumBalance,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.balance = balance;
    this.interestRate = interestRate;
    this.lastInterestCalculation = lastInterestCalculation;
    this.accountType = accountType;
    this.status = status;
    this.minimumBalance = minimumBalance;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static ACCOUNT_TYPES = {
    REGULAR: 'regular',
    FIXED: 'fixed',
    SPECIAL: 'special'
  };

  static ACCOUNT_STATUS = {
    ACTIVE: 'active',
    DORMANT: 'dormant',
    FROZEN: 'frozen',
    CLOSED: 'closed'
  };

  static fromJson(json) {
    return new SavingsAccount({
      id: json.id,
      userId: json.userId,
      balance: parseFloat(json.balance),
      interestRate: parseFloat(json.interestRate),
      lastInterestCalculation: json.lastInterestCalculation ? new Date(json.lastInterestCalculation) : null,
      accountType: json.accountType || SavingsAccount.ACCOUNT_TYPES.REGULAR,
      status: json.status || SavingsAccount.ACCOUNT_STATUS.ACTIVE,
      minimumBalance: parseFloat(json.minimumBalance || 0),
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      balance: this.balance,
      interestRate: this.interestRate,
      lastInterestCalculation: this.lastInterestCalculation?.toISOString(),
      accountType: this.accountType,
      status: this.status,
      minimumBalance: this.minimumBalance,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Helper methods
  isActive() {
    return this.status === SavingsAccount.ACCOUNT_STATUS.ACTIVE;
  }

  canWithdraw(amount) {
    return this.isActive() && (this.balance - amount) >= this.minimumBalance;
  }

  calculateInterest(asOfDate = new Date()) {
    if (!this.lastInterestCalculation) return 0;
    
    const days = (asOfDate - this.lastInterestCalculation) / (1000 * 60 * 60 * 24);
    const annualRate = this.interestRate / 100;
    const dailyRate = annualRate / 365;
    
    return this.balance * dailyRate * days;
  }
}