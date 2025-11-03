import axios from 'axios';

class PaymentService {
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL;
    this.axios = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Payment Processing Methods
  async initializePayment({
    amount,
    currency,
    paymentMethod,
    email,
    metadata = {},
    callbackUrl
  }) {
    try {
      const response = await this.axios.post('/payments/initialize', {
        amount,
        currency,
        paymentMethod,
        email,
        metadata,
        callbackUrl
      });
      
      return {
        paymentId: response.data.paymentId,
        reference: response.data.reference,
        authorizationUrl: response.data.authorizationUrl,
        accessCode: response.data.accessCode
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async verifyPayment(reference) {
    try {
      const response = await this.axios.get(`/payments/verify/${reference}`);
      return {
        status: response.data.status,
        message: response.data.message,
        data: response.data.data
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async getPaymentStatus(paymentId) {
    try {
      const response = await this.axios.get(`/payments/${paymentId}/status`);
      return {
        status: response.data.status,
        amount: response.data.amount,
        currency: response.data.currency,
        paymentMethod: response.data.paymentMethod,
        paidAt: response.data.paidAt,
        metadata: response.data.metadata
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Card Payment Methods
  async tokenizeCard(cardData) {
    try {
      const response = await this.axios.post('/payments/cards/tokenize', cardData);
      return {
        token: response.data.token,
        last4: response.data.last4,
        expiryMonth: response.data.expiryMonth,
        expiryYear: response.data.expiryYear,
        brand: response.data.brand
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async chargeCard({
    token,
    amount,
    currency,
    email,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post('/payments/cards/charge', {
        token,
        amount,
        currency,
        email,
        metadata
      });
      return {
        status: response.data.status,
        reference: response.data.reference,
        message: response.data.message,
        data: response.data.data
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Bank Transfer Methods
  async generateTransferReference({
    amount,
    email,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post('/payments/bank-transfer/reference', {
        amount,
        email,
        metadata
      });
      return {
        reference: response.data.reference,
        accountNumber: response.data.accountNumber,
        bankName: response.data.bankName,
        accountName: response.data.accountName,
        expiresAt: response.data.expiresAt
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // USSD Payment Methods
  async generateUssdCode({
    amount,
    email,
    bank,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post('/payments/ussd/generate', {
        amount,
        email,
        bank,
        metadata
      });
      return {
        ussdCode: response.data.ussdCode,
        reference: response.data.reference,
        expiresAt: response.data.expiresAt
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // QR Code Payment Methods
  async generateQrCode({
    amount,
    currency,
    description,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post('/payments/qr/generate', {
        amount,
        currency,
        description,
        metadata
      });
      return {
        qrCode: response.data.qrCode,
        reference: response.data.reference,
        expiresAt: response.data.expiresAt
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Refund Methods
  async initiateRefund({
    transactionId,
    amount,
    reason,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post('/payments/refund', {
        transactionId,
        amount,
        reason,
        metadata
      });
      return {
        refundId: response.data.refundId,
        status: response.data.status,
        message: response.data.message
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  async getRefundStatus(refundId) {
    try {
      const response = await this.axios.get(`/payments/refund/${refundId}`);
      return {
        status: response.data.status,
        amount: response.data.amount,
        processingFee: response.data.processingFee,
        settledAt: response.data.settledAt
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Payment Plans
  async createPaymentPlan({
    name,
    amount,
    interval,
    duration,
    description,
    metadata = {}
  }) {
    try {
      const response = await this.axios.post('/payments/plans', {
        name,
        amount,
        interval,
        duration,
        description,
        metadata
      });
      return {
        planId: response.data.planId,
        name: response.data.name,
        amount: response.data.amount,
        interval: response.data.interval,
        status: response.data.status
      };
    } catch (error) {
      throw this._handleError(error);
    }
  }

  // Webhook Validation
  validateWebhookSignature(signature, payload) {
    // Implement webhook signature validation logic here
    return true;
  }

  // Error Handling
  _handleError(error) {
    if (error.response) {
      const { status, data } = error.response;
      return new Error(data.message || `Payment error: ${status}`);
    } else if (error.request) {
      return new Error('No response from payment server');
    } else {
      return new Error(error.message);
    }
  }
}

export const paymentService = new PaymentService();