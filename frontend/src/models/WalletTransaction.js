class WalletTransaction {
  constructor({
    id,
    walletId,
    userId,
    type,
    amount,
    fee,
    currency,
    status,
    reference,
    description,
    metadata,
    balanceBefore,
    balanceAfter,
    source,
    destination,
    paymentMethod,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.walletId = walletId;
    this.userId = userId;
    this.type = type;
    this.amount = amount;
    this.fee = fee;
    this.currency = currency;
    this.status = status;
    this.reference = reference;
    this.description = description;
    this.metadata = metadata;
    this.balanceBefore = balanceBefore;
    this.balanceAfter = balanceAfter;
    this.source = source;
    this.destination = destination;
    this.paymentMethod = paymentMethod;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static TYPES = {
    DEPOSIT: 'deposit',
    WITHDRAWAL: 'withdrawal',
    TRANSFER: 'transfer',
    PAYMENT: 'payment',
    REFUND: 'refund',
    FEE: 'fee'
  };

  static STATUS = {
    PENDING: 'pending',
    PROCESSING: 'processing',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REVERSED: 'reversed'
  };

  static PAYMENT_METHODS = {
    BANK_TRANSFER: 'bank_transfer',
    CARD: 'card',
    WALLET: 'wallet',
    USSD: 'ussd',
    QR_CODE: 'qr_code'
  };

  static fromJson(json) {
    return new WalletTransaction({
      id: json.id,
      walletId: json.walletId,
      userId: json.userId,
      type: json.type,
      amount: parseFloat(json.amount),
      fee: parseFloat(json.fee || 0),
      currency: json.currency,
      status: json.status || WalletTransaction.STATUS.PENDING,
      reference: json.reference,
      description: json.description,
      metadata: json.metadata || {},
      balanceBefore: parseFloat(json.balanceBefore),
      balanceAfter: parseFloat(json.balanceAfter),
      source: json.source,
      destination: json.destination,
      paymentMethod: json.paymentMethod,
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      walletId: this.walletId,
      userId: this.userId,
      type: this.type,
      amount: this.amount,
      fee: this.fee,
      currency: this.currency,
      status: this.status,
      reference: this.reference,
      description: this.description,
      metadata: this.metadata,
      balanceBefore: this.balanceBefore,
      balanceAfter: this.balanceAfter,
      source: this.source,
      destination: this.destination,
      paymentMethod: this.paymentMethod,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Helper methods
  isDebit() {
    return [
      WalletTransaction.TYPES.WITHDRAWAL,
      WalletTransaction.TYPES.TRANSFER,
      WalletTransaction.TYPES.PAYMENT,
      WalletTransaction.TYPES.FEE
    ].includes(this.type);
  }

  isCredit() {
    return [
      WalletTransaction.TYPES.DEPOSIT,
      WalletTransaction.TYPES.REFUND
    ].includes(this.type);
  }

  getAmount() {
    return this.isDebit() ? -this.amount : this.amount;
  }

  getTotalAmount() {
    return Math.abs(this.amount) + (this.fee || 0);
  }

  // Status methods
  isPending() {
    return this.status === WalletTransaction.STATUS.PENDING;
  }

  isProcessing() {
    return this.status === WalletTransaction.STATUS.PROCESSING;
  }

  isCompleted() {
    return this.status === WalletTransaction.STATUS.COMPLETED;
  }

  isFailed() {
    return this.status === WalletTransaction.STATUS.FAILED;
  }

  isReversed() {
    return this.status === WalletTransaction.STATUS.REVERSED;
  }

  getStatusColor() {
    switch(this.status) {
      case WalletTransaction.STATUS.COMPLETED:
        return 'success';
      case WalletTransaction.STATUS.PENDING:
      case WalletTransaction.STATUS.PROCESSING:
        return 'warning';
      case WalletTransaction.STATUS.FAILED:
        return 'danger';
      case WalletTransaction.STATUS.REVERSED:
        return 'info';
      default:
        return 'secondary';
    }
  }

  // Formatting methods
  formatAmount() {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: this.currency
    }).format(this.amount);
  }

  formatFee() {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: this.currency
    }).format(this.fee);
  }

  // Statement methods
  getStatementEntry() {
    return {
      date: this.createdAt,
      reference: this.reference,
      description: this.description,
      type: this.type,
      amount: this.getAmount(),
      fee: this.fee,
      total: this.getTotalAmount(),
      balanceBefore: this.balanceBefore,
      balanceAfter: this.balanceAfter,
      status: this.status
    };
  }

  getSummary() {
    return {
      type: this.type,
      amount: this.formatAmount(),
      fee: this.formatFee(),
      status: this.status,
      reference: this.reference,
      description: this.description,
      date: this.createdAt,
      paymentMethod: this.paymentMethod
    };
  }
}