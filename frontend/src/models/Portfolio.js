class Portfolio {
  constructor({
    id,
    userId,
    totalInvestment,
    currentValue,
    totalReturns,
    unrealizedReturns,
    realizedReturns,
    riskScore,
    lastValuationDate,
    metadata,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.totalInvestment = totalInvestment;
    this.currentValue = currentValue;
    this.totalReturns = totalReturns;
    this.unrealizedReturns = unrealizedReturns;
    this.realizedReturns = realizedReturns;
    this.riskScore = riskScore;
    this.lastValuationDate = lastValuationDate;
    this.metadata = metadata;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static RISK_SCORE_RANGES = {
    CONSERVATIVE: { min: 0, max: 20 },
    MODERATE_CONSERVATIVE: { min: 21, max: 40 },
    MODERATE: { min: 41, max: 60 },
    MODERATE_AGGRESSIVE: { min: 61, max: 80 },
    AGGRESSIVE: { min: 81, max: 100 }
  };

  static fromJson(json) {
    return new Portfolio({
      id: json.id,
      userId: json.userId,
      totalInvestment: parseFloat(json.totalInvestment),
      currentValue: parseFloat(json.currentValue),
      totalReturns: parseFloat(json.totalReturns),
      unrealizedReturns: parseFloat(json.unrealizedReturns),
      realizedReturns: parseFloat(json.realizedReturns),
      riskScore: parseInt(json.riskScore),
      lastValuationDate: json.lastValuationDate ? new Date(json.lastValuationDate) : null,
      metadata: json.metadata || {},
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      totalInvestment: this.totalInvestment,
      currentValue: this.currentValue,
      totalReturns: this.totalReturns,
      unrealizedReturns: this.unrealizedReturns,
      realizedReturns: this.realizedReturns,
      riskScore: this.riskScore,
      lastValuationDate: this.lastValuationDate?.toISOString(),
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Performance calculation methods
  getTotalROI() {
    if (this.totalInvestment === 0) return 0;
    return ((this.currentValue - this.totalInvestment) / this.totalInvestment) * 100;
  }

  getRealizedROI() {
    if (this.totalInvestment === 0) return 0;
    return (this.realizedReturns / this.totalInvestment) * 100;
  }

  getUnrealizedROI() {
    if (this.totalInvestment === 0) return 0;
    return (this.unrealizedReturns / this.totalInvestment) * 100;
  }

  // Risk profile methods
  getRiskProfile() {
    for (const [profile, range] of Object.entries(Portfolio.RISK_SCORE_RANGES)) {
      if (this.riskScore >= range.min && this.riskScore <= range.max) {
        return profile;
      }
    }
    return 'UNKNOWN';
  }

  getRiskScoreColor() {
    const riskProfile = this.getRiskProfile();
    switch(riskProfile) {
      case 'CONSERVATIVE':
        return 'info';
      case 'MODERATE_CONSERVATIVE':
        return 'success';
      case 'MODERATE':
        return 'warning';
      case 'MODERATE_AGGRESSIVE':
        return 'orange';
      case 'AGGRESSIVE':
        return 'danger';
      default:
        return 'secondary';
    }
  }

  // Performance metrics
  getPerformanceMetrics() {
    return {
      totalROI: this.getTotalROI(),
      realizedROI: this.getRealizedROI(),
      unrealizedROI: this.getUnrealizedROI(),
      currentValue: this.currentValue,
      totalInvestment: this.totalInvestment,
      totalReturns: this.totalReturns,
      riskProfile: this.getRiskProfile(),
      lastValuation: this.lastValuationDate
    };
  }

  // Valuation methods
  needsRevaluation(maxDays = 7) {
    if (!this.lastValuationDate) return true;
    const daysSinceLastValuation = Math.floor(
      (new Date() - this.lastValuationDate) / (1000 * 60 * 60 * 24)
    );
    return daysSinceLastValuation >= maxDays;
  }

  updateValuation(newValue, realized = 0) {
    const oldValue = this.currentValue;
    this.currentValue = newValue;
    this.realizedReturns += realized;
    this.unrealizedReturns = this.currentValue - this.totalInvestment - this.realizedReturns;
    this.totalReturns = this.realizedReturns + this.unrealizedReturns;
    this.lastValuationDate = new Date();
    this.updatedAt = new Date();
    
    return {
      valuationChange: this.currentValue - oldValue,
      realized,
      newUnrealized: this.unrealizedReturns
    };
  }
}