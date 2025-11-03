class InvestmentTransaction {
  constructor({
    id,
    userId,
    portfolioId,
    productId,
    type,
    amount,
    units,
    unitPrice,
    status,
    maturityDate,
    expectedReturn,
    actualReturn,
    reference,
    metadata,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.portfolioId = portfolioId;
    this.productId = productId;
    this.type = type;
    this.amount = amount;
    this.units = units;
    this.unitPrice = unitPrice;
    this.status = status;
    this.maturityDate = maturityDate;
    this.expectedReturn = expectedReturn;
    this.actualReturn = actualReturn;
    this.reference = reference;
    this.metadata = metadata;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static TYPES = {
    PURCHASE: 'purchase',
    SALE: 'sale',
    DIVIDEND: 'dividend',
    INTEREST: 'interest',
    MATURITY: 'maturity'
  };

  static STATUS = {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    CANCELLED: 'cancelled',
    MATURED: 'matured'
  };

  static fromJson(json) {
    return new InvestmentTransaction({
      id: json.id,
      userId: json.userId,
      portfolioId: json.portfolioId,
      productId: json.productId,
      type: json.type,
      amount: parseFloat(json.amount),
      units: parseFloat(json.units),
      unitPrice: parseFloat(json.unitPrice),
      status: json.status || InvestmentTransaction.STATUS.PENDING,
      maturityDate: json.maturityDate ? new Date(json.maturityDate) : null,
      expectedReturn: parseFloat(json.expectedReturn || 0),
      actualReturn: parseFloat(json.actualReturn || 0),
      reference: json.reference,
      metadata: json.metadata || {},
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      portfolioId: this.portfolioId,
      productId: this.productId,
      type: this.type,
      amount: this.amount,
      units: this.units,
      unitPrice: this.unitPrice,
      status: this.status,
      maturityDate: this.maturityDate?.toISOString(),
      expectedReturn: this.expectedReturn,
      actualReturn: this.actualReturn,
      reference: this.reference,
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Helper methods
  isPurchase() {
    return this.type === InvestmentTransaction.TYPES.PURCHASE;
  }

  isSale() {
    return this.type === InvestmentTransaction.TYPES.SALE;
  }

  isDividend() {
    return this.type === InvestmentTransaction.TYPES.DIVIDEND;
  }

  isInterest() {
    return this.type === InvestmentTransaction.TYPES.INTEREST;
  }

  isMaturity() {
    return this.type === InvestmentTransaction.TYPES.MATURITY;
  }

  isPending() {
    return this.status === InvestmentTransaction.STATUS.PENDING;
  }

  isCompleted() {
    return this.status === InvestmentTransaction.STATUS.COMPLETED;
  }

  isFailed() {
    return this.status === InvestmentTransaction.STATUS.FAILED;
  }

  isCancelled() {
    return this.status === InvestmentTransaction.STATUS.CANCELLED;
  }

  isMatured() {
    return this.status === InvestmentTransaction.STATUS.MATURED;
  }

  // Maturity tracking
  getDaysToMaturity() {
    if (!this.maturityDate) return null;
    const now = new Date();
    const diff = this.maturityDate - now;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  isNearMaturity(daysThreshold = 7) {
    const daysToMaturity = this.getDaysToMaturity();
    return daysToMaturity !== null && daysToMaturity <= daysThreshold && daysToMaturity > 0;
  }

  // Performance tracking
  getCurrentReturn() {
    return this.actualReturn || this.expectedReturn;
  }

  getROI() {
    if (this.amount === 0) return 0;
    return (this.getCurrentReturn() / this.amount) * 100;
  }

  getStatusColor() {
    switch(this.status) {
      case InvestmentTransaction.STATUS.COMPLETED:
        return 'success';
      case InvestmentTransaction.STATUS.PENDING:
        return 'warning';
      case InvestmentTransaction.STATUS.FAILED:
        return 'danger';
      case InvestmentTransaction.STATUS.CANCELLED:
        return 'secondary';
      case InvestmentTransaction.STATUS.MATURED:
        return 'info';
      default:
        return 'secondary';
    }
  }

  // Transaction summary
  getSummary() {
    return {
      type: this.type,
      amount: this.amount,
      units: this.units,
      unitPrice: this.unitPrice,
      status: this.status,
      return: this.getCurrentReturn(),
      roi: this.getROI(),
      daysToMaturity: this.getDaysToMaturity(),
      isNearMaturity: this.isNearMaturity()
    };
  }
}