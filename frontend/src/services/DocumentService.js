import axios from 'axios';
import { notificationService } from './NotificationService';

class DocumentService {
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL;
    this.axios = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }

  // Upload a document
  async uploadDocument(file, metadata) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('metadata', JSON.stringify(metadata));

      const response = await this.axios.post('/documents/upload', formData);
      return response.data;
    } catch (error) {
      console.error('Error uploading document:', error);
      throw this._handleError(error);
    }
  }

  // Get document by ID
  async getDocument(documentId) {
    try {
      const response = await this.axios.get(`/documents/${documentId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching document:', error);
      throw this._handleError(error);
    }
  }

  // Get all documents for a user
  async getUserDocuments(filters = {}) {
    try {
      const response = await this.axios.get('/documents', {
        params: filters
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user documents:', error);
      throw this._handleError(error);
    }
  }

  // Update document metadata
  async updateDocument(documentId, metadata) {
    try {
      const response = await this.axios.patch(`/documents/${documentId}`, metadata);
      return response.data;
    } catch (error) {
      console.error('Error updating document:', error);
      throw this._handleError(error);
    }
  }

  // Delete a document
  async deleteDocument(documentId) {
    try {
      await this.axios.delete(`/documents/${documentId}`);
    } catch (error) {
      console.error('Error deleting document:', error);
      throw this._handleError(error);
    }
  }

  // Get document categories
  async getCategories() {
    try {
      const response = await this.axios.get('/documents/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching document categories:', error);
      throw this._handleError(error);
    }
  }

  // Request document verification
  async requestVerification(documentId) {
    try {
      const response = await this.axios.post(`/documents/${documentId}/verify`);
      return response.data;
    } catch (error) {
      console.error('Error requesting document verification:', error);
      throw this._handleError(error);
    }
  }

  // Get document verification status
  async getVerificationStatus(documentId) {
    try {
      const response = await this.axios.get(`/documents/${documentId}/verification`);
      return response.data;
    } catch (error) {
      console.error('Error fetching verification status:', error);
      throw this._handleError(error);
    }
  }

  // Download document
  async downloadDocument(documentId) {
    try {
      const response = await this.axios.get(`/documents/${documentId}/download`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error downloading document:', error);
      throw this._handleError(error);
    }
  }

  // Sign document
  async signDocument(documentId, signature) {
    try {
      const response = await this.axios.post(`/documents/${documentId}/sign`, {
        signature
      });
      return response.data;
    } catch (error) {
      console.error('Error signing document:', error);
      throw this._handleError(error);
    }
  }

  // Verify document signature
  async verifySignature(documentId) {
    try {
      const response = await this.axios.get(`/documents/${documentId}/signature/verify`);
      return response.data;
    } catch (error) {
      console.error('Error verifying signature:', error);
      throw this._handleError(error);
    }
  }

  // Get document expiry notifications
  async getExpiryNotifications() {
    try {
      const response = await this.axios.get('/documents/expiry-notifications');
      return response.data;
    } catch (error) {
      console.error('Error fetching expiry notifications:', error);
      throw this._handleError(error);
    }
  }

  // Update document expiry notifications
  async updateExpiryNotifications(documentId, settings) {
    try {
      const response = await this.axios.patch(
        `/documents/${documentId}/expiry-notifications`,
        settings
      );
      return response.data;
    } catch (error) {
      console.error('Error updating expiry notifications:', error);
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

  // Document Categories
  getDocumentTypes() {
    return [
      'identity',
      'address_proof',
      'income_proof',
      'bank_statement',
      'tax_documents',
      'certificates',
      'agreements',
      'others'
    ];
  }

  // Document Status
  getDocumentStatus() {
    return [
      'pending',
      'under_review',
      'verified',
      'rejected',
      'expired'
    ];
  }
}

export const documentService = new DocumentService();