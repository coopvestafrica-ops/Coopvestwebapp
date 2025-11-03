import { http } from '../utils/http';
import { GuarantorEligibilityResult } from '../models/GuarantorEligibilityResult';
import { LoanGuarantor } from '../models/LoanGuarantor';

class GuarantorService {
  static instance = null;

  static getInstance() {
    if (!GuarantorService.instance) {
      GuarantorService.instance = new GuarantorService();
    }
    return GuarantorService.instance;
  }

  // Check eligibility for being a guarantor
  async checkEligibility(memberId) {
    try {
      const response = await http.get(`/api/guarantors/eligibility/${memberId}`);
      return GuarantorEligibilityResult.fromJson(response);
    } catch (error) {
      console.error('Error checking guarantor eligibility:', error);
      throw error;
    }
  }

  // Validate guarantor code/QR
  async validateGuarantorCode(code) {
    try {
      const response = await http.post('/api/guarantors/validate-code', { code });
      return {
        isValid: response.isValid,
        loanDetails: response.loanDetails,
        message: response.message
      };
    } catch (error) {
      console.error('Error validating guarantor code:', error);
      throw error;
    }
  }

  // Get stats about guarantor's current guarantees
  async getGuaranteeStats() {
    try {
      const response = await http.get('/api/guarantors/stats');
      return {
        activeGuarantees: response.activeGuarantees,
        totalGuaranteedAmount: response.totalGuaranteedAmount,
        availableLimit: response.availableLimit,
        riskScore: response.riskScore
      };
    } catch (error) {
      console.error('Error fetching guarantor stats:', error);
      throw error;
    }
  }

  // Confirm guarantee for a loan
  async confirmGuarantee(loanId) {
    try {
      const response = await http.post(`/api/guarantors/confirm/${loanId}`);
      return LoanGuarantor.fromJson(response);
    } catch (error) {
      console.error('Error confirming guarantee:', error);
      throw error;
    }
  }

  // Get list of loans guaranteed by the user
  async getMyGuarantees(filters = {}) {
    try {
      const response = await http.get('/api/guarantors/my-guarantees', { params: filters });
      return {
        guarantees: response.guarantees.map(g => LoanGuarantor.fromJson(g)),
        total: response.total,
        page: response.page,
        limit: response.limit
      };
    } catch (error) {
      console.error('Error fetching guarantees:', error);
      throw error;
    }
  }

  // Get list of guarantors for a specific loan
  async getLoanGuarantors(loanId) {
    try {
      const response = await http.get(`/api/loans/${loanId}/guarantors`);
      return response.guarantors.map(g => LoanGuarantor.fromJson(g));
    } catch (error) {
      console.error('Error fetching loan guarantors:', error);
      throw error;
    }
  }

  // Revoke a guarantee (if allowed by business rules)
  async revokeGuarantee(loanId, reason) {
    try {
      const response = await http.post(`/api/guarantors/revoke/${loanId}`, { reason });
      return {
        success: response.success,
        message: response.message
      };
    } catch (error) {
      console.error('Error revoking guarantee:', error);
      throw error;
    }
  }

  // Check if a user can be added as a guarantor for a specific loan
  async canGuaranteeLoan(loanId) {
    try {
      const response = await http.get(`/api/guarantors/can-guarantee/${loanId}`);
      return {
        canGuarantee: response.canGuarantee,
        message: response.message,
        requiredCriteria: response.requiredCriteria
      };
    } catch (error) {
      console.error('Error checking guarantee eligibility:', error);
      throw error;
    }
  }

  // Request guarantor replacement
  async requestReplacement(loanId, guarantorId, reason) {
    try {
      const response = await http.post(`/api/guarantors/${guarantorId}/replace`, {
        loanId,
        reason
      });
      return {
        success: response.success,
        message: response.message,
        replacementCode: response.replacementCode
      };
    } catch (error) {
      console.error('Error requesting guarantor replacement:', error);
      throw error;
    }
  }
}