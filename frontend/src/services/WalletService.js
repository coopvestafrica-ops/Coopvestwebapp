import { Wallet } from '../models/Wallet';
import { WalletTransaction } from '../models/WalletTransaction';
import { LinkedBankAccount } from '../models/LinkedBankAccount';
import axios from 'axios';

class WalletService {
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL;
    this.axios = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Wallet Management Methods
  async getWallet(userId) {
    try {
      const response = await this.axios.get(`/wallets/${userId}`);
      return Wallet.fromJson(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async createWallet(userId, type = Wallet.TYPES.MAIN) {
    try {
      const response = await this.axios.post('/wallets', {
        userId,
        type
      });
      return Wallet.fromJson(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Balance Operations
  async checkBalance(walletId) {
    try {
      const response = await this.axios.get(`/wallets/${walletId}/balance`);
      return {
        balance: parseFloat(response.data.balance),
        availableBalance: parseFloat(response.data.availableBalance),
        holdBalance: parseFloat(response.data.holdBalance)
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async holdFunds(walletId, amount, reason) {
    try {
      const response = await this.axios.post(`/wallets/${walletId}/hold`, {
        amount,
        reason
      });
      return response.data.success;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async releaseFunds(walletId, amount, reason) {
    try {
      const response = await this.axios.post(`/wallets/${walletId}/release`, {
        amount,
        reason
      });
      return response.data.success;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Transaction Methods
  async createTransaction(walletId, {
    type,
    amount,
    currency,
    description,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post(`/wallets/${walletId}/transactions`, {
        type,
        amount,
        currency,
        description,
        metadata
      });
      return WalletTransaction.fromJson(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async getTransaction(transactionId) {
    try {
      const response = await this.axios.get(`/transactions/${transactionId}`);
      return WalletTransaction.fromJson(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async getTransactionHistory(walletId, params = {}) {
    try {
      const response = await this.axios.get(`/wallets/${walletId}/transactions`, {
        params: {
          page: params.page || 1,
          limit: params.limit || 20,
          startDate: params.startDate,
          endDate: params.endDate,
          type: params.type,
          status: params.status
        }
      });
      
      return {
        transactions: response.data.transactions.map(tx => WalletTransaction.fromJson(tx)),
        pagination: response.data.pagination
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Bank Account Management
  async linkBankAccount(userId, {
    bankName,
    accountNumber,
    accountName,
    bankCode,
    accountType
  }) {
    try {
      const response = await this.axios.post(`/users/${userId}/bank-accounts`, {
        bankName,
        accountNumber,
        accountName,
        bankCode,
        accountType
      });
      return LinkedBankAccount.fromJson(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async verifyBankAccount(accountId) {
    try {
      const response = await this.axios.post(`/bank-accounts/${accountId}/verify`);
      return LinkedBankAccount.fromJson(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async getBankAccounts(userId) {
    try {
      const response = await this.axios.get(`/users/${userId}/bank-accounts`);
      return response.data.map(account => LinkedBankAccount.fromJson(account));
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async setDefaultBankAccount(userId, accountId) {
    try {
      const response = await this.axios.put(
        `/users/${userId}/bank-accounts/${accountId}/default`
      );
      return LinkedBankAccount.fromJson(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Fund Transfer Methods
  async initiateTransfer(walletId, {
    amount,
    destinationType,
    destination,
    description,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post(`/wallets/${walletId}/transfers`, {
        amount,
        destinationType, // 'bank_account', 'wallet'
        destination,
        description,
        metadata
      });
      return WalletTransaction.fromJson(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async fundWallet(walletId, {
    amount,
    currency,
    paymentMethod,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post(`/wallets/${walletId}/fund`, {
        amount,
        currency,
        paymentMethod,
        metadata
      });
      return {
        transaction: WalletTransaction.fromJson(response.data.transaction),
        paymentData: response.data.paymentData
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Statement Generation
  async generateStatement(walletId, {
    startDate,
    endDate,
    format = 'pdf'
  }) {
    try {
      const response = await this.axios.post(
        `/wallets/${walletId}/statements`,
        {
          startDate,
          endDate,
          format
        },
        {
          responseType: 'blob'
        }
      );
      
      return {
        data: response.data,
        filename: `statement_${startDate}_${endDate}.${format}`
      };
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

export const walletService = new WalletService();