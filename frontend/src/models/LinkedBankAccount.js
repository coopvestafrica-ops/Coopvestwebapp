class LinkedBankAccount {
  constructor({
    id,
    userId,
    bankName,
    accountNumber,
    accountName,
    bankCode,
    accountType,
    currency,
    isVerified,
    isDefault,
    status,
    metadata,
    lastUsedAt,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.bankName = bankName;
    this.accountNumber = accountNumber;
    this.accountName = accountName;
    this.bankCode = bankCode;
    this.accountType = accountType;
    this.currency = currency;
    this.isVerified = isVerified;
    this.isDefault = isDefault;
    this.status = status;
    this.metadata = metadata;
    this.lastUsedAt = lastUsedAt;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static ACCOUNT_TYPES = {
    SAVINGS: 'savings',
    CURRENT: 'current',
    CORPORATE: 'corporate'
  };

  static STATUS = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    PENDING_VERIFICATION: 'pending_verification',
    VERIFICATION_FAILED: 'verification_failed'
  };

  static fromJson(json) {
    return new LinkedBankAccount({
      id: json.id,
      userId: json.userId,
      bankName: json.bankName,
      accountNumber: json.accountNumber,
      accountName: json.accountName,
      bankCode: json.bankCode,
      accountType: json.accountType || LinkedBankAccount.ACCOUNT_TYPES.SAVINGS,
      currency: json.currency,
      isVerified: Boolean(json.isVerified),
      isDefault: Boolean(json.isDefault),
      status: json.status || LinkedBankAccount.STATUS.PENDING_VERIFICATION,
      metadata: json.metadata || {},
      lastUsedAt: json.lastUsedAt ? new Date(json.lastUsedAt) : null,
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      bankName: this.bankName,
      accountNumber: this.accountNumber,
      accountName: this.accountName,
      bankCode: this.bankCode,
      accountType: this.accountType,
      currency: this.currency,
      isVerified: this.isVerified,
      isDefault: this.isDefault,
      status: this.status,
      metadata: this.metadata,
      lastUsedAt: this.lastUsedAt?.toISOString(),
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Status methods
  isActive() {
    return this.status === LinkedBankAccount.STATUS.ACTIVE;
  }

  isPendingVerification() {
    return this.status === LinkedBankAccount.STATUS.PENDING_VERIFICATION;
  }

  hasVerificationFailed() {
    return this.status === LinkedBankAccount.STATUS.VERIFICATION_FAILED;
  }

  // Bank account management methods
  markAsVerified() {
    this.isVerified = true;
    this.status = LinkedBankAccount.STATUS.ACTIVE;
    this.updatedAt = new Date();
  }

  markAsDefault() {
    this.isDefault = true;
    this.updatedAt = new Date();
  }

  updateLastUsed() {
    this.lastUsedAt = new Date();
    this.updatedAt = new Date();
  }

  // Utility methods
  getMaskedAccountNumber() {
    if (!this.accountNumber) return '';
    const len = this.accountNumber.length;
    const prefix = this.accountNumber.substring(0, 2);
    const suffix = this.accountNumber.substring(len - 4);
    return `${prefix}****${suffix}`;
  }

  getStatusColor() {
    switch(this.status) {
      case LinkedBankAccount.STATUS.ACTIVE:
        return 'success';
      case LinkedBankAccount.STATUS.INACTIVE:
        return 'secondary';
      case LinkedBankAccount.STATUS.PENDING_VERIFICATION:
        return 'warning';
      case LinkedBankAccount.STATUS.VERIFICATION_FAILED:
        return 'danger';
      default:
        return 'secondary';
    }
  }

  // Display methods
  getSummary() {
    return {
      bankName: this.bankName,
      accountNumber: this.getMaskedAccountNumber(),
      accountName: this.accountName,
      accountType: this.accountType,
      status: this.status,
      isDefault: this.isDefault,
      isVerified: this.isVerified,
      lastUsed: this.lastUsedAt
    };
  }

  // Validation methods
  isValidForWithdrawal() {
    return this.isActive() && this.isVerified;
  }

  getValidationStatus() {
    if (!this.isVerified) {
      return {
        valid: false,
        message: 'Bank account not verified'
      };
    }

    if (!this.isActive()) {
      return {
        valid: false,
        message: 'Bank account inactive'
      };
    }

    return {
      valid: true,
      message: 'Bank account valid for transactions'
    };
  }
}