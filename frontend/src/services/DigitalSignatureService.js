import axios from 'axios';

class DigitalSignatureService {
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL;
    this.axios = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Initialize digital signature
  async initializeSignature(documentId) {
    try {
      const response = await this.axios.post('/signatures/initialize', {
        documentId
      });
      return response.data;
    } catch (error) {
      console.error('Error initializing signature:', error);
      throw this._handleError(error);
    }
  }

  // Sign document
  async signDocument(documentId, signature, signaturePosition) {
    try {
      const response = await this.axios.post(`/signatures/${documentId}/sign`, {
        signature,
        position: signaturePosition
      });
      return response.data;
    } catch (error) {
      console.error('Error signing document:', error);
      throw this._handleError(error);
    }
  }

  // Verify signature
  async verifySignature(documentId) {
    try {
      const response = await this.axios.get(`/signatures/${documentId}/verify`);
      return response.data;
    } catch (error) {
      console.error('Error verifying signature:', error);
      throw this._handleError(error);
    }
  }

  // Get signature status
  async getSignatureStatus(documentId) {
    try {
      const response = await this.axios.get(`/signatures/${documentId}/status`);
      return response.data;
    } catch (error) {
      console.error('Error getting signature status:', error);
      throw this._handleError(error);
    }
  }

  // Get all signers for a document
  async getDocumentSigners(documentId) {
    try {
      const response = await this.axios.get(`/signatures/${documentId}/signers`);
      return response.data;
    } catch (error) {
      console.error('Error getting document signers:', error);
      throw this._handleError(error);
    }
  }

  // Add signer to document
  async addSigner(documentId, signerData) {
    try {
      const response = await this.axios.post(`/signatures/${documentId}/signers`, signerData);
      return response.data;
    } catch (error) {
      console.error('Error adding signer:', error);
      throw this._handleError(error);
    }
  }

  // Remove signer from document
  async removeSigner(documentId, signerId) {
    try {
      await this.axios.delete(`/signatures/${documentId}/signers/${signerId}`);
    } catch (error) {
      console.error('Error removing signer:', error);
      throw this._handleError(error);
    }
  }

  // Get signature certificate
  async getSignatureCertificate(documentId) {
    try {
      const response = await this.axios.get(`/signatures/${documentId}/certificate`);
      return response.data;
    } catch (error) {
      console.error('Error getting signature certificate:', error);
      throw this._handleError(error);
    }
  }

  // Validate certificate
  async validateCertificate(certificateId) {
    try {
      const response = await this.axios.get(`/signatures/certificates/${certificateId}/validate`);
      return response.data;
    } catch (error) {
      console.error('Error validating certificate:', error);
      throw this._handleError(error);
    }
  }

  // Error handling
  _handleError(error) {
    if (error.response) {
      const { status, data } = error.response;
      return new Error(data.message || `Server error: ${status}`);
    }
    return error;
  }
}

export const digitalSignatureService = new DigitalSignatureService();