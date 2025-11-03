import { io } from 'socket.io-client';
import axios from 'axios';

class NotificationService {
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL;
    this.socket = null;
    this.notifications = [];
    this.listeners = new Set();
    this.isConnected = false;
  }

  // Initialize WebSocket connection
  async connect(userId) {
    try {
      this.socket = io(`${this.baseUrl}/notifications`, {
        auth: {
          userId
        }
      });

      this.socket.on('connect', () => {
        this.isConnected = true;
        console.log('Connected to notification server');
      });

      this.socket.on('notification', (notification) => {
        this.notifications.unshift(notification);
        this._notifyListeners(notification);
      });

      this.socket.on('disconnect', () => {
        this.isConnected = false;
        console.log('Disconnected from notification server');
      });

      // Fetch existing notifications
      await this.fetchNotifications();
    } catch (error) {
      console.error('Error connecting to notification server:', error);
      throw error;
    }
  }

  // Fetch existing notifications
  async fetchNotifications() {
    try {
      const response = await axios.get(`${this.baseUrl}/notifications`);
      this.notifications = response.data;
      this._notifyListeners();
      return this.notifications;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  // Add notification listener
  addListener(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  // Remove notification listener
  removeListener(callback) {
    this.listeners.delete(callback);
  }

  // Notify all listeners
  _notifyListeners(newNotification = null) {
    this.listeners.forEach(listener => listener(newNotification));
  }

  // Mark notification as read
  async markAsRead(notificationId) {
    try {
      await axios.patch(`${this.baseUrl}/notifications/${notificationId}/read`);
      const notification = this.notifications.find(n => n.id === notificationId);
      if (notification) {
        notification.isRead = true;
        this._notifyListeners();
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  // Mark all notifications as read
  async markAllAsRead() {
    try {
      await axios.patch(`${this.baseUrl}/notifications/read-all`);
      this.notifications.forEach(n => n.isRead = true);
      this._notifyListeners();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  // Delete notification
  async deleteNotification(notificationId) {
    try {
      await axios.delete(`${this.baseUrl}/notifications/${notificationId}`);
      this.notifications = this.notifications.filter(n => n.id !== notificationId);
      this._notifyListeners();
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  // Clear all notifications
  async clearAll() {
    try {
      await axios.delete(`${this.baseUrl}/notifications`);
      this.notifications = [];
      this._notifyListeners();
    } catch (error) {
      console.error('Error clearing notifications:', error);
      throw error;
    }
  }

  // Get notification preferences
  async getPreferences() {
    try {
      const response = await axios.get(`${this.baseUrl}/notifications/preferences`);
      return response.data;
    } catch (error) {
      console.error('Error fetching notification preferences:', error);
      throw error;
    }
  }

  // Update notification preferences
  async updatePreferences(preferences) {
    try {
      await axios.patch(`${this.baseUrl}/notifications/preferences`, preferences);
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      throw error;
    }
  }

  // Get unread count
  getUnreadCount() {
    return this.notifications.filter(n => !n.isRead).length;
  }

  // Get notification types for filtering
  getNotificationTypes() {
    return [
      'payment_reminder',
      'investment_update',
      'account_activity',
      'document_verification',
      'loan_update',
      'system_notification'
    ];
  }

  // Disconnect WebSocket
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }
}

export const notificationService = new NotificationService();