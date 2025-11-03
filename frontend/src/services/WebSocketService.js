import { io } from 'socket.io-client';
import { notificationService } from './NotificationService';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.listeners = new Map();
  }

  // Initialize WebSocket connection
  async connect(userId) {
    if (this.socket?.connected) return;

    try {
      this.socket = io(process.env.NEXT_PUBLIC_WS_URL, {
        auth: {
          userId
        },
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000
      });

      this.setupEventHandlers();
      this.setupReconnection();
      this.setupErrorHandling();

    } catch (error) {
      console.error('WebSocket connection error:', error);
      throw error;
    }
  }

  // Set up main event handlers
  setupEventHandlers() {
    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyListeners('connection', { status: 'connected' });
    });

    this.socket.on('document_update', (data) => {
      console.log('Document update received:', data);
      this.notifyListeners('document_update', data);
    });

    this.socket.on('verification_status', (data) => {
      console.log('Verification status update:', data);
      this.notifyListeners('verification_status', data);
      
      // Create notification for verification status change
      notificationService.addNotification({
        type: 'document_verification',
        title: 'Document Verification Update',
        message: `Document "${data.fileName}" ${data.status}`,
        data: { documentId: data.documentId }
      });
    });

    this.socket.on('document_expiry', (data) => {
      console.log('Document expiry notification:', data);
      this.notifyListeners('document_expiry', data);
      
      // Create notification for document expiry
      notificationService.addNotification({
        type: 'document_verification',
        title: 'Document Expiring Soon',
        message: `Document "${data.fileName}" will expire in ${data.daysUntilExpiry} days`,
        data: { documentId: data.documentId }
      });
    });
  }

  // Set up reconnection handling
  setupReconnection() {
    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      this.isConnected = false;
      this.notifyListeners('connection', { status: 'disconnected' });
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('WebSocket reconnected after', attemptNumber, 'attempts');
      this.isConnected = true;
      this.notifyListeners('connection', { status: 'reconnected' });
    });

    this.socket.on('reconnect_attempt', (attemptNumber) => {
      console.log('Attempting to reconnect:', attemptNumber);
      this.reconnectAttempts = attemptNumber;
      this.notifyListeners('connection', {
        status: 'reconnecting',
        attempt: attemptNumber
      });
    });

    this.socket.on('reconnect_failed', () => {
      console.log('WebSocket reconnection failed');
      this.notifyListeners('connection', { status: 'reconnect_failed' });
    });
  }

  // Set up error handling
  setupErrorHandling() {
    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.notifyListeners('error', {
        type: 'connect_error',
        error: error.message
      });
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
      this.notifyListeners('error', {
        type: 'socket_error',
        error: error.message
      });
    });
  }

  // Add event listener
  subscribe(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.listeners.delete(event);
        }
      }
    };
  }

  // Notify all listeners for an event
  notifyListeners(event, data) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  // Send message to server
  emit(event, data) {
    if (!this.isConnected) {
      console.warn('WebSocket is not connected');
      return;
    }
    this.socket.emit(event, data);
  }

  // Join a room (for specific document updates)
  joinRoom(roomId) {
    this.emit('join_room', { roomId });
  }

  // Leave a room
  leaveRoom(roomId) {
    this.emit('leave_room', { roomId });
  }

  // Disconnect WebSocket
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Get connection status
  getStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts
    };
  }
}

export const webSocketService = new WebSocketService();