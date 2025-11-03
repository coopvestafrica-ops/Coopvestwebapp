class InvestmentProduct {
  constructor({
    id,
    name,
    description,
    type,
    riskLevel,
    minAmount,
    maxAmount,
    minTenure,
    maxTenure,
    interestRate,
    interestType,
    lockupPeriod,
    availableUnits,
    totalUnits,
    status,
    features,
    requirements,
    metadata,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.type = type;
    this.riskLevel = riskLevel;
    this.minAmount = minAmount;
    this.maxAmount = maxAmount;
    this.minTenure = minTenure;
    this.maxTenure = maxTenure;
    this.interestRate = interestRate;
    this.interestType = interestType;
    this.lockupPeriod = lockupPeriod;
    this.availableUnits = availableUnits;
    this.totalUnits = totalUnits;
    this.status = status;
    this.features = features;
    this.requirements = requirements;
    this.metadata = metadata;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static TYPES = {
    FIXED_DEPOSIT: 'fixed_deposit',
    MUTUAL_FUND: 'mutual_fund',
    BONDS: 'bonds',
    STOCKS: 'stocks',
    REAL_ESTATE: 'real_estate',
    AGRICULTURE: 'agriculture'
  };

  static RISK_LEVELS = {
    VERY_LOW: 'very_low',
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    VERY_HIGH: 'very_high'
  };

  static INTEREST_TYPES = {
    FIXED: 'fixed',
    VARIABLE: 'variable',
    PERFORMANCE_BASED: 'performance_based'
  };

  static STATUS = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    CLOSED: 'closed',
    FULLY_SUBSCRIBED: 'fully_subscribed'
  };

  static fromJson(json) {
    return new InvestmentProduct({
      id: json.id,
      name: json.name,
      description: json.description,
      type: json.type,
      riskLevel: json.riskLevel,
      minAmount: parseFloat(json.minAmount),
      maxAmount: parseFloat(json.maxAmount),
      minTenure: parseInt(json.minTenure),
      maxTenure: parseInt(json.maxTenure),
      interestRate: parseFloat(json.interestRate),
      interestType: json.interestType,
      lockupPeriod: parseInt(json.lockupPeriod),
      availableUnits: parseInt(json.availableUnits),
      totalUnits: parseInt(json.totalUnits),
      status: json.status || InvestmentProduct.STATUS.ACTIVE,
      features: json.features || [],
      requirements: json.requirements || [],
      metadata: json.metadata || {},
      createdAt: json.createdAt ? new Date(json.createdAt) : new Date(),
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date()
    });
  }

  toJson() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      type: this.type,
      riskLevel: this.riskLevel,
      minAmount: this.minAmount,
      maxAmount: this.maxAmount,
      minTenure: this.minTenure,
      maxTenure: this.maxTenure,
      interestRate: this.interestRate,
      interestType: this.interestType,
      lockupPeriod: this.lockupPeriod,
      availableUnits: this.availableUnits,
      totalUnits: this.totalUnits,
      status: this.status,
      features: this.features,
      requirements: this.requirements,
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Helper methods
  isActive() {
    return this.status === InvestmentProduct.STATUS.ACTIVE;
  }

  isFullySubscribed() {
    return this.status === InvestmentProduct.STATUS.FULLY_SUBSCRIBED;
  }

  getAvailabilityPercentage() {
    return (this.availableUnits / this.totalUnits) * 100;
  }

  isAvailable() {
    return this.isActive() && this.availableUnits > 0;
  }

  canInvest(amount) {
    return amount >= this.minAmount && 
           (this.maxAmount === 0 || amount <= this.maxAmount);
  }

  getRiskLevelColor() {
    switch(this.riskLevel) {
      case InvestmentProduct.RISK_LEVELS.VERY_LOW:
        return 'info';
      case InvestmentProduct.RISK_LEVELS.LOW:
        return 'success';
      case InvestmentProduct.RISK_LEVELS.MEDIUM:
        return 'warning';
      case InvestmentProduct.RISK_LEVELS.HIGH:
        return 'orange';
      case InvestmentProduct.RISK_LEVELS.VERY_HIGH:
        return 'danger';
      default:
        return 'secondary';
    }
  }

  getStatusColor() {
    switch(this.status) {
      case InvestmentProduct.STATUS.ACTIVE:
        return 'success';
      case InvestmentProduct.STATUS.INACTIVE:
        return 'warning';
      case InvestmentProduct.STATUS.CLOSED:
        return 'danger';
      case InvestmentProduct.STATUS.FULLY_SUBSCRIBED:
        return 'info';
      default:
        return 'secondary';
    }
  }

  // ROI calculation methods
  calculateProjectedReturns(amount, tenure) {
    if (!this.canInvest(amount) || tenure < this.minTenure || 
        (this.maxTenure > 0 && tenure > this.maxTenure)) {
      return null;
    }

    let returns = 0;
    switch(this.interestType) {
      case InvestmentProduct.INTEREST_TYPES.FIXED:
        returns = (amount * this.interestRate * tenure) / (100 * 12);
        break;
      case InvestmentProduct.INTEREST_TYPES.VARIABLE:
        // For variable rate, we use the current rate as an estimate
        returns = (amount * this.interestRate * tenure) / (100 * 12);
        break;
      case InvestmentProduct.INTEREST_TYPES.PERFORMANCE_BASED:
        // For performance-based, returns are calculated based on historical data
        // This should be implemented based on specific product requirements
        returns = 0;
        break;
    }

    return {
      investmentAmount: amount,
      projectedReturns: returns,
      totalValue: amount + returns,
      annualizedReturn: (returns * 12) / (amount * tenure) * 100
    };
  }
}