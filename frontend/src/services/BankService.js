import axios from 'axios';

class BankService {
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL;
    this.axios = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Bank List Methods
  async getBankList() {
    try {
      const response = await this.axios.get('/banks');
      return response.data.map(bank => ({
        code: bank.code,
        name: bank.name,
        longCode: bank.longCode,
        ussdTemplate: bank.ussdTemplate
      }));
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Account Verification
  async verifyBankAccount(bankCode, accountNumber) {
    try {
      const response = await this.axios.post('/banks/verify-account', {
        bankCode,
        accountNumber
      });
      return {
        accountName: response.data.accountName,
        accountNumber: response.data.accountNumber,
        bankCode: response.data.bankCode,
        bankName: response.data.bankName
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Transfer Methods
  async initiateTransfer({
    amount,
    bankCode,
    accountNumber,
    accountName,
    reference,
    narration
  }) {
    try {
      const response = await this.axios.post('/transfers/initiate', {
        amount,
        bankCode,
        accountNumber,
        accountName,
        reference,
        narration
      });
      return {
        transferId: response.data.transferId,
        reference: response.data.reference,
        status: response.data.status
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async getTransferStatus(transferId) {
    try {
      const response = await this.axios.get(`/transfers/${transferId}/status`);
      return {
        status: response.data.status,
        message: response.data.message,
        completedAt: response.data.completedAt
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Payment Methods
  async getPaymentMethods() {
    try {
      const response = await this.axios.get('/payment-methods');
      return response.data.map(method => ({
        id: method.id,
        name: method.name,
        type: method.type,
        currency: method.currency,
        minimumAmount: method.minimumAmount,
        maximumAmount: method.maximumAmount,
        fee: method.fee,
        processingTime: method.processingTime,
        isActive: method.isActive
      }));
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async calculateTransferFee(amount, bankCode) {
    try {
      const response = await this.axios.post('/transfers/calculate-fee', {
        amount,
        bankCode
      });
      return {
        fee: response.data.fee,
        total: response.data.total,
        breakdown: response.data.breakdown
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Bank Branch Methods
  async getBankBranches(bankCode) {
    try {
      const response = await this.axios.get(`/banks/${bankCode}/branches`);
      return response.data.map(branch => ({
        code: branch.code,
        name: branch.name,
        address: branch.address,
        city: branch.city,
        state: branch.state
      }));
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Error Handling
  _handleError(error) {
    if (error.response) {
      // Server responded with error
      const { status, data } = error.response;
      return new Error(data.message || `Server error: ${status}`);
    } else if (error.request) {
      // Request made but no response
      return new Error('No response from server');
    } else {
      // Error in request setup
      return new Error(error.message);
    }
  }
}

export const bankService = new BankService();