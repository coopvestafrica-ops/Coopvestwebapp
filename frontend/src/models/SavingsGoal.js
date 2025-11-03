class SavingsGoal {
  constructor({
    id,
    userId,
    accountId,
    name,
    targetAmount,
    currentAmount = 0,
    deadline,
    frequency,
    autoDeduct = false,
    deductionAmount,
    status,
    category,
    description,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.accountId = accountId;
    this.name = name;
    this.targetAmount = targetAmount;
    this.currentAmount = currentAmount;
    this.deadline = deadline;
    this.frequency = frequency;
    this.autoDeduct = autoDeduct;
    this.deductionAmount = deductionAmount;
    this.status = status;
    this.category = category;
    this.description = description;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static FREQUENCIES = {
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly'
  };

  static STATUS = {
    ACTIVE: 'active',
    ACHIEVED: 'achieved',
    BEHIND: 'behind',
    CANCELLED: 'cancelled'
  };

  static CATEGORIES = {
    EDUCATION: 'education',
    HOUSING: 'housing',
    EMERGENCY: 'emergency',
    RETIREMENT: 'retirement',
    VACATION: 'vacation',
    OTHER: 'other'
  };

  static fromJson(json) {
    return new SavingsGoal({
      id: json.id,
      userId: json.userId,
      accountId: json.accountId,
      name: json.name,
      targetAmount: parseFloat(json.targetAmount),
      currentAmount: parseFloat(json.currentAmount || 0),
      deadline: json.deadline ? new Date(json.deadline) : null,
      frequency: json.frequency,
      autoDeduct: json.autoDeduct || false,
      deductionAmount: json.deductionAmount ? parseFloat(json.deductionAmount) : null,
      status: json.status || SavingsGoal.STATUS.ACTIVE,
      category: json.category || SavingsGoal.CATEGORIES.OTHER,
      description: json.description,
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      accountId: this.accountId,
      name: this.name,
      targetAmount: this.targetAmount,
      currentAmount: this.currentAmount,
      deadline: this.deadline?.toISOString(),
      frequency: this.frequency,
      autoDeduct: this.autoDeduct,
      deductionAmount: this.deductionAmount,
      status: this.status,
      category: this.category,
      description: this.description,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Helper methods
  getProgress() {
    return (this.currentAmount / this.targetAmount) * 100;
  }

  getRemainingAmount() {
    return this.targetAmount - this.currentAmount;
  }

  getDaysRemaining() {
    if (!this.deadline) return null;
    const now = new Date();
    return Math.ceil((this.deadline - now) / (1000 * 60 * 60 * 24));
  }

  isAchieved() {
    return this.currentAmount >= this.targetAmount;
  }

  isBehindSchedule() {
    if (!this.deadline) return false;
    
    const now = new Date();
    const totalDays = (this.deadline - this.createdAt) / (1000 * 60 * 60 * 24);
    const elapsedDays = (now - this.createdAt) / (1000 * 60 * 60 * 24);
    const expectedProgress = (elapsedDays / totalDays) * this.targetAmount;
    
    return this.currentAmount < expectedProgress;
  }

  getRequiredSavingRate() {
    if (!this.deadline) return null;
    
    const daysRemaining = this.getDaysRemaining();
    if (daysRemaining <= 0) return null;
    
    const remainingAmount = this.getRemainingAmount();
    return remainingAmount / daysRemaining;
  }
}