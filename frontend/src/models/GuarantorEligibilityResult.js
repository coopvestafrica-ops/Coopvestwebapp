class GuarantorEligibilityResult {
  constructor({
    isEligible,
    reasons,
    criteriaResults,
    user
  }) {
    this.isEligible = isEligible;
    this.reasons = reasons;
    this.criteriaResults = criteriaResults;
    this.user = user;
  }

  static fromJson(json) {
    return new GuarantorEligibilityResult({
      isEligible: json.isEligible,
      reasons: Array.isArray(json.reasons) ? json.reasons : [],
      criteriaResults: json.criteria || {},
      user: json.user || null
    });
  }

  toJson() {
    return {
      isEligible: this.isEligible,
      reasons: this.reasons,
      criteria: this.criteriaResults,
      user: this.user
    };
  }

  // Helper methods to check specific criteria
  meetsMinimumSavings(minimumAmount = 20000) {
    return this.criteriaResults?.minimumSavings === true || 
           (this.user?.savings || 0) >= minimumAmount;
  }

  hasValidMembership() {
    return this.criteriaResults?.validMembership === true;
  }

  hasActiveLoans() {
    return this.criteriaResults?.hasActiveLoans === true;
  }

  exceedsGuaranteeLimit() {
    return this.criteriaResults?.guaranteeLimitExceeded === true;
  }

  // Get formatted eligibility message
  getEligibilityMessage() {
    if (this.isEligible) {
      return 'Eligible to be a guarantor';
    }
    return this.reasons.length > 0 
      ? this.reasons[0] 
      : 'Not eligible to be a guarantor';
  }
}