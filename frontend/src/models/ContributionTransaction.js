class ContributionTransaction {
  constructor({
    id,
    accountId,
    userId,
    amount,
    type,
    status,
    paymentMethod,
    reference,
    description,
    metadata,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.accountId = accountId;
    this.userId = userId;
    this.amount = amount;
    this.type = type;
    this.status = status;
    this.paymentMethod = paymentMethod;
    this.reference = reference;
    this.description = description;
    this.metadata = metadata;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static TYPES = {
    CONTRIBUTION: 'contribution',
    REFUND: 'refund',
    ADJUSTMENT: 'adjustment'
  };

  static STATUS = {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REVERSED: 'reversed'
  };

  static PAYMENT_METHODS = {
    BANK_TRANSFER: 'bank_transfer',
    CARD_PAYMENT: 'card_payment',
    AUTO_DEBIT: 'auto_debit',
    WALLET: 'wallet'
  };

  static fromJson(json) {
    return new ContributionTransaction({
      id: json.id,
      accountId: json.accountId,
      userId: json.userId,
      amount: parseFloat(json.amount),
      type: json.type || ContributionTransaction.TYPES.CONTRIBUTION,
      status: json.status || ContributionTransaction.STATUS.PENDING,
      paymentMethod: json.paymentMethod,
      reference: json.reference,
      description: json.description,
      metadata: json.metadata || {},
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      accountId: this.accountId,
      userId: this.userId,
      amount: this.amount,
      type: this.type,
      status: this.status,
      paymentMethod: this.paymentMethod,
      reference: this.reference,
      description: this.description,
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Helper methods
  isContribution() {
    return this.type === ContributionTransaction.TYPES.CONTRIBUTION;
  }

  isRefund() {
    return this.type === ContributionTransaction.TYPES.REFUND;
  }

  isAdjustment() {
    return this.type === ContributionTransaction.TYPES.ADJUSTMENT;
  }

  isPending() {
    return this.status === ContributionTransaction.STATUS.PENDING;
  }

  isCompleted() {
    return this.status === ContributionTransaction.STATUS.COMPLETED;
  }

  isFailed() {
    return this.status === ContributionTransaction.STATUS.FAILED;
  }

  isReversed() {
    return this.status === ContributionTransaction.STATUS.REVERSED;
  }

  isAutoDebit() {
    return this.paymentMethod === ContributionTransaction.PAYMENT_METHODS.AUTO_DEBIT;
  }

  getStatusColor() {
    switch(this.status) {
      case ContributionTransaction.STATUS.COMPLETED:
        return 'success';
      case ContributionTransaction.STATUS.PENDING:
        return 'warning';
      case ContributionTransaction.STATUS.FAILED:
        return 'danger';
      case ContributionTransaction.STATUS.REVERSED:
        return 'info';
      default:
        return 'secondary';
    }
  }

  getPaymentMethodIcon() {
    switch(this.paymentMethod) {
      case ContributionTransaction.PAYMENT_METHODS.BANK_TRANSFER:
        return 'bank';
      case ContributionTransaction.PAYMENT_METHODS.CARD_PAYMENT:
        return 'credit-card';
      case ContributionTransaction.PAYMENT_METHODS.AUTO_DEBIT:
        return 'clock';
      case ContributionTransaction.PAYMENT_METHODS.WALLET:
        return 'wallet';
      default:
        return 'money';
    }
  }

  // Format amount for display
  getFormattedAmount() {
    return this.isRefund() ? `-${this.amount}` : this.amount;
  }
}