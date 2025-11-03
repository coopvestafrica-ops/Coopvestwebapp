class SavingsTransaction {
  constructor({
    id,
    accountId,
    userId,
    type,
    amount,
    balance,
    description,
    status,
    reference,
    metadata,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.accountId = accountId;
    this.userId = userId;
    this.type = type;
    this.amount = amount;
    this.balance = balance;
    this.description = description;
    this.status = status;
    this.reference = reference;
    this.metadata = metadata;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static TYPES = {
    DEPOSIT: 'deposit',
    WITHDRAWAL: 'withdrawal',
    INTEREST: 'interest',
    TRANSFER: 'transfer',
    FEE: 'fee',
    REVERSAL: 'reversal'
  };

  static STATUS = {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REVERSED: 'reversed'
  };

  static fromJson(json) {
    return new SavingsTransaction({
      id: json.id,
      accountId: json.accountId,
      userId: json.userId,
      type: json.type,
      amount: parseFloat(json.amount),
      balance: parseFloat(json.balance),
      description: json.description,
      status: json.status || SavingsTransaction.STATUS.COMPLETED,
      reference: json.reference,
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
      type: this.type,
      amount: this.amount,
      balance: this.balance,
      description: this.description,
      status: this.status,
      reference: this.reference,
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Helper methods
  isDebit() {
    return [
      SavingsTransaction.TYPES.WITHDRAWAL,
      SavingsTransaction.TYPES.FEE
    ].includes(this.type);
  }

  isCredit() {
    return [
      SavingsTransaction.TYPES.DEPOSIT,
      SavingsTransaction.TYPES.INTEREST,
      SavingsTransaction.TYPES.REVERSAL
    ].includes(this.type);
  }

  isPending() {
    return this.status === SavingsTransaction.STATUS.PENDING;
  }

  isCompleted() {
    return this.status === SavingsTransaction.STATUS.COMPLETED;
  }

  isFailed() {
    return this.status === SavingsTransaction.STATUS.FAILED;
  }

  isReversed() {
    return this.status === SavingsTransaction.STATUS.REVERSED;
  }

  getFormattedAmount() {
    return this.isDebit() ? `-${this.amount}` : `+${this.amount}`;
  }

  getStatusColor() {
    switch(this.status) {
      case SavingsTransaction.STATUS.COMPLETED:
        return 'success';
      case SavingsTransaction.STATUS.PENDING:
        return 'warning';
      case SavingsTransaction.STATUS.FAILED:
        return 'danger';
      case SavingsTransaction.STATUS.REVERSED:
        return 'info';
      default:
        return 'secondary';
    }
  }
}