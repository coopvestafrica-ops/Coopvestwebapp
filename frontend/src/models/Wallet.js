class Wallet {
  constructor({
    id,
    userId,
    balance,
    availableBalance,
    holdBalance,
    currency,
    status,
    type,
    lastTransactionDate,
    metadata,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.balance = balance;
    this.availableBalance = availableBalance;
    this.holdBalance = holdBalance;
    this.currency = currency;
    this.status = status;
    this.type = type;
    this.lastTransactionDate = lastTransactionDate;
    this.metadata = metadata;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static TYPES = {
    MAIN: 'main',
    SAVINGS: 'savings',
    INVESTMENT: 'investment'
  };

  static STATUS = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    SUSPENDED: 'suspended',
    CLOSED: 'closed'
  };

  static CURRENCIES = {
    NGN: 'NGN',
    USD: 'USD',
    EUR: 'EUR',
    GBP: 'GBP'
  };

  static fromJson(json) {
    return new Wallet({
      id: json.id,
      userId: json.userId,
      balance: parseFloat(json.balance),
      availableBalance: parseFloat(json.availableBalance),
      holdBalance: parseFloat(json.holdBalance),
      currency: json.currency || Wallet.CURRENCIES.NGN,
      status: json.status || Wallet.STATUS.ACTIVE,
      type: json.type || Wallet.TYPES.MAIN,
      lastTransactionDate: json.lastTransactionDate ? new Date(json.lastTransactionDate) : null,
      metadata: json.metadata || {},
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      balance: this.balance,
      availableBalance: this.availableBalance,
      holdBalance: this.holdBalance,
      currency: this.currency,
      status: this.status,
      type: this.type,
      lastTransactionDate: this.lastTransactionDate?.toISOString(),
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Balance management methods
  canDebit(amount) {
    return this.isActive() && amount <= this.availableBalance;
  }

  updateBalance(amount, type = 'credit') {
    const oldBalance = this.balance;
    const oldAvailableBalance = this.availableBalance;

    if (type === 'credit') {
      this.balance += amount;
      this.availableBalance += amount;
    } else {
      this.balance -= amount;
      this.availableBalance -= amount;
    }

    this.lastTransactionDate = new Date();
    this.updatedAt = new Date();

    return {
      balanceChange: this.balance - oldBalance,
      availableBalanceChange: this.availableBalance - oldAvailableBalance
    };
  }

  hold(amount) {
    if (!this.canDebit(amount)) return false;

    this.availableBalance -= amount;
    this.holdBalance += amount;
    this.updatedAt = new Date();
    return true;
  }

  release(amount) {
    if (amount > this.holdBalance) return false;

    this.availableBalance += amount;
    this.holdBalance -= amount;
    this.updatedAt = new Date();
    return true;
  }

  // Status methods
  isActive() {
    return this.status === Wallet.STATUS.ACTIVE;
  }

  isSuspended() {
    return this.status === Wallet.STATUS.SUSPENDED;
  }

  isClosed() {
    return this.status === Wallet.STATUS.CLOSED;
  }

  getStatusColor() {
    switch(this.status) {
      case Wallet.STATUS.ACTIVE:
        return 'success';
      case Wallet.STATUS.INACTIVE:
        return 'warning';
      case Wallet.STATUS.SUSPENDED:
        return 'danger';
      case Wallet.STATUS.CLOSED:
        return 'secondary';
      default:
        return 'secondary';
    }
  }

  // Utility methods
  formatAmount(amount) {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: this.currency
    }).format(amount);
  }

  getFormattedBalance() {
    return this.formatAmount(this.balance);
  }

  getFormattedAvailableBalance() {
    return this.formatAmount(this.availableBalance);
  }

  getFormattedHoldBalance() {
    return this.formatAmount(this.holdBalance);
  }

  getSummary() {
    return {
      balance: this.getFormattedBalance(),
      availableBalance: this.getFormattedAvailableBalance(),
      holdBalance: this.getFormattedHoldBalance(),
      status: this.status,
      type: this.type,
      lastTransaction: this.lastTransactionDate
    };
  }
}