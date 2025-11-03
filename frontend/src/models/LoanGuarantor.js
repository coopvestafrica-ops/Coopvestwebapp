class LoanGuarantor {
  static STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REVOKED: 'revoked',
    DEFAULTED: 'defaulted'
  };

  constructor({
    id = null,
    userId,
    fullName,
    membershipId,
    guaranteedAmount,
    guaranteedAt,
    status = LoanGuarantor.STATUS.PENDING,
    isEligible = true,
    maxAmount = null,
    metrics = null,
    lastValidated = null,
    validationAttempts = 0
  }) {
    this.id = id;
    this.userId = userId;
    this.fullName = fullName;
    this.membershipId = membershipId;
    this.guaranteedAmount = guaranteedAmount;
    this.guaranteedAt = guaranteedAt;
    this.status = status;
    this.isEligible = isEligible;
    this.maxAmount = maxAmount;
    this.metrics = metrics;
    this.lastValidated = lastValidated;
    this.validationAttempts = validationAttempts;
  }

  static fromJson(json) {
    return new LoanGuarantor({
      id: json.id,
      userId: json.userId,
      fullName: json.fullName,
      membershipId: json.membershipId,
      guaranteedAmount: parseFloat(json.guaranteedAmount),
      guaranteedAt: json.guaranteedAt ? new Date(json.guaranteedAt) : new Date(),
      status: json.status || LoanGuarantor.STATUS.PENDING,
      isEligible: json.isEligible !== undefined ? json.isEligible : true,
      maxAmount: json.maxAmount ? parseFloat(json.maxAmount) : null,
      metrics: json.metrics || null,
      lastValidated: json.lastValidated ? new Date(json.lastValidated) : null,
      validationAttempts: parseInt(json.validationAttempts || 0)
    });
  }

  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      fullName: this.fullName,
      membershipId: this.membershipId,
      guaranteedAmount: this.guaranteedAmount,
      guaranteedAt: this.guaranteedAt.toISOString(),
      status: this.status,
      isEligible: this.isEligible,
      maxAmount: this.maxAmount,
      metrics: this.metrics,
      lastValidated: this.lastValidated?.toISOString(),
      validationAttempts: this.validationAttempts
    };
  }

  // Check if guarantor is approved
  isApproved() {
    return this.status === LoanGuarantor.STATUS.APPROVED;
  }

  // Check if guarantor is pending
  isPending() {
    return this.status === LoanGuarantor.STATUS.PENDING;
  }

  // Check if guarantor is revoked
  isRevoked() {
    return this.status === LoanGuarantor.STATUS.REVOKED;
  }

  // Check if guarantor has defaulted
  isDefaulted() {
    return this.status === LoanGuarantor.STATUS.DEFAULTED;
  }

  // Get formatted status text
  getStatusText() {
    return this.status.charAt(0).toUpperCase() + this.status.slice(1);
  }

  // Get status color for UI
  getStatusColor() {
    switch (this.status) {
      case LoanGuarantor.STATUS.APPROVED:
        return 'success';
      case LoanGuarantor.STATUS.REVOKED:
        return 'danger';
      case LoanGuarantor.STATUS.DEFAULTED:
        return 'error';
      case LoanGuarantor.STATUS.PENDING:
      default:
        return 'warning';
    }
  }

  // Calculate time since guaranteed
  getTimeSinceGuaranteed() {
    const now = new Date();
    const diffInDays = Math.floor((now - this.guaranteedAt) / (1000 * 60 * 60 * 24));
    if (diffInDays < 1) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 30) return `${diffInDays} days ago`;
    const diffInMonths = Math.floor(diffInDays / 30);
    return `${diffInMonths} ${diffInMonths === 1 ? 'month' : 'months'} ago`;
  }
}