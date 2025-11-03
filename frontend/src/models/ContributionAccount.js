class ContributionAccount {
  constructor({
    id,
    userId,
    monthlyAmount,
    totalContributed,
    lastContributionDate,
    nextContributionDate,
    contributionDay,
    status,
    autoDeductionEnabled,
    autoDeductionSource,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.monthlyAmount = monthlyAmount;
    this.totalContributed = totalContributed;
    this.lastContributionDate = lastContributionDate;
    this.nextContributionDate = nextContributionDate;
    this.contributionDay = contributionDay;
    this.status = status;
    this.autoDeductionEnabled = autoDeductionEnabled;
    this.autoDeductionSource = autoDeductionSource;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static STATUS = {
    ACTIVE: 'active',
    SUSPENDED: 'suspended',
    DEFAULTED: 'defaulted',
    CLOSED: 'closed'
  };

  static SOURCE_TYPES = {
    BANK_ACCOUNT: 'bank_account',
    DEBIT_CARD: 'debit_card',
    WALLET: 'wallet'
  };

  static fromJson(json) {
    return new ContributionAccount({
      id: json.id,
      userId: json.userId,
      monthlyAmount: parseFloat(json.monthlyAmount),
      totalContributed: parseFloat(json.totalContributed),
      lastContributionDate: json.lastContributionDate ? new Date(json.lastContributionDate) : null,
      nextContributionDate: json.nextContributionDate ? new Date(json.nextContributionDate) : null,
      contributionDay: parseInt(json.contributionDay),
      status: json.status || ContributionAccount.STATUS.ACTIVE,
      autoDeductionEnabled: Boolean(json.autoDeductionEnabled),
      autoDeductionSource: json.autoDeductionSource,
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      monthlyAmount: this.monthlyAmount,
      totalContributed: this.totalContributed,
      lastContributionDate: this.lastContributionDate?.toISOString(),
      nextContributionDate: this.nextContributionDate?.toISOString(),
      contributionDay: this.contributionDay,
      status: this.status,
      autoDeductionEnabled: this.autoDeductionEnabled,
      autoDeductionSource: this.autoDeductionSource,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Helper methods
  isActive() {
    return this.status === ContributionAccount.STATUS.ACTIVE;
  }

  isSuspended() {
    return this.status === ContributionAccount.STATUS.SUSPENDED;
  }

  isDefaulted() {
    return this.status === ContributionAccount.STATUS.DEFAULTED;
  }

  isClosed() {
    return this.status === ContributionAccount.STATUS.CLOSED;
  }

  getContributionProgress(year, month) {
    const targetDate = new Date(year, month);
    const startDate = new Date(this.createdAt);
    const monthsDiff = (targetDate.getFullYear() - startDate.getFullYear()) * 12 + 
                      (targetDate.getMonth() - startDate.getMonth());
    
    const expectedAmount = this.monthlyAmount * monthsDiff;
    const progressPercentage = (this.totalContributed / expectedAmount) * 100;
    
    return {
      expected: expectedAmount,
      actual: this.totalContributed,
      percentage: Math.min(progressPercentage, 100)
    };
  }

  calculateNextContributionDate() {
    const now = new Date();
    const nextDate = new Date(now.getFullYear(), now.getMonth(), this.contributionDay);
    
    if (nextDate <= now) {
      nextDate.setMonth(nextDate.getMonth() + 1);
    }
    
    return nextDate;
  }

  isDueForContribution() {
    if (!this.nextContributionDate || !this.isActive()) {
      return false;
    }
    return new Date() >= this.nextContributionDate;
  }

  getStatusColor() {
    switch(this.status) {
      case ContributionAccount.STATUS.ACTIVE:
        return 'success';
      case ContributionAccount.STATUS.SUSPENDED:
        return 'warning';
      case ContributionAccount.STATUS.DEFAULTED:
        return 'danger';
      case ContributionAccount.STATUS.CLOSED:
        return 'secondary';
      default:
        return 'secondary';
    }
  }

  // Auto-deduction methods
  hasValidAutoDeduction() {
    return this.autoDeductionEnabled && this.autoDeductionSource;
  }

  getAutoDeductionSourceType() {
    return this.autoDeductionSource?.type || null;
  }

  updateAutoDeduction(enabled, source = null) {
    this.autoDeductionEnabled = enabled;
    if (source) {
      this.autoDeductionSource = source;
    }
    this.updatedAt = new Date();
  }
}