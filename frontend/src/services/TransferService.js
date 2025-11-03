import axios from 'axios';

class TransferService {
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL;
    this.axios = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Internal Transfer Methods
  async transferToWallet({
    sourceWalletId,
    destinationWalletId,
    amount,
    description,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post('/transfers/wallet-to-wallet', {
        sourceWalletId,
        destinationWalletId,
        amount,
        description,
        metadata
      });
      return {
        transferId: response.data.transferId,
        status: response.data.status,
        sourceTransaction: response.data.sourceTransaction,
        destinationTransaction: response.data.destinationTransaction
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Bank Transfer Methods
  async transferToBank({
    walletId,
    bankCode,
    accountNumber,
    accountName,
    amount,
    narration,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post('/transfers/wallet-to-bank', {
        walletId,
        bankCode,
        accountNumber,
        accountName,
        amount,
        narration,
        metadata
      });
      return {
        transferId: response.data.transferId,
        reference: response.data.reference,
        status: response.data.status,
        expectedDeliveryDate: response.data.expectedDeliveryDate
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async bulkTransferToBank(transfers) {
    try {
      const response = await this.axios.post('/transfers/bulk-bank-transfer', {
        transfers
      });
      return {
        batchId: response.data.batchId,
        successful: response.data.successful,
        failed: response.data.failed,
        totalAmount: response.data.totalAmount
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Transfer Status Methods
  async getTransferStatus(transferId) {
    try {
      const response = await this.axios.get(`/transfers/${transferId}/status`);
      return {
        status: response.data.status,
        message: response.data.message,
        completedAt: response.data.completedAt,
        settlementDate: response.data.settlementDate
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async getBulkTransferStatus(batchId) {
    try {
      const response = await this.axios.get(`/transfers/bulk/${batchId}/status`);
      return {
        status: response.data.status,
        totalTransfers: response.data.totalTransfers,
        completedTransfers: response.data.completedTransfers,
        failedTransfers: response.data.failedTransfers,
        pendingTransfers: response.data.pendingTransfers
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Transfer Limits
  async getTransferLimits(walletId) {
    try {
      const response = await this.axios.get(`/transfers/${walletId}/limits`);
      return {
        dailyLimit: response.data.dailyLimit,
        singleTransferLimit: response.data.singleTransferLimit,
        remainingDailyLimit: response.data.remainingDailyLimit,
        monthlyLimit: response.data.monthlyLimit,
        remainingMonthlyLimit: response.data.remainingMonthlyLimit
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Fee Calculation
  async calculateTransferFee({
    amount,
    transferType,
    destinationType,
    destination
  }) {
    try {
      const response = await this.axios.post('/transfers/calculate-fee', {
        amount,
        transferType,
        destinationType,
        destination
      });
      return {
        fee: response.data.fee,
        vat: response.data.vat,
        totalFee: response.data.totalFee,
        finalAmount: response.data.finalAmount,
        breakdown: response.data.breakdown
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Recurring Transfer Methods
  async setupRecurringTransfer({
    walletId,
    destination,
    destinationType,
    amount,
    frequency,
    startDate,
    endDate,
    description,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post('/transfers/recurring', {
        walletId,
        destination,
        destinationType,
        amount,
        frequency,
        startDate,
        endDate,
        description,
        metadata
      });
      return {
        recurringTransferId: response.data.recurringTransferId,
        nextTransferDate: response.data.nextTransferDate,
        status: response.data.status
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async updateRecurringTransfer(recurringTransferId, updates) {
    try {
      const response = await this.axios.put(
        `/transfers/recurring/${recurringTransferId}`,
        updates
      );
      return {
        status: response.data.status,
        message: response.data.message,
        nextTransferDate: response.data.nextTransferDate
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async cancelRecurringTransfer(recurringTransferId) {
    try {
      const response = await this.axios.delete(
        `/transfers/recurring/${recurringTransferId}`
      );
      return {
        status: response.data.status,
        message: response.data.message
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Error Handling
  _handleError(error) {
    if (error.response) {
      const { status, data } = error.response;
      return new Error(data.message || `Transfer error: ${status}`);
    } else if (error.request) {
      return new Error('No response from transfer server');
    } else {
      return new Error(error.message);
    }
  }
}

export const transferService = new TransferService();