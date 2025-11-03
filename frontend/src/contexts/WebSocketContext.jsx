import React, { createContext, useContext, useState, useEffect } from 'react';
import { message } from 'antd';
import { webSocketService } from '../services/WebSocketService';

const WebSocketContext = createContext({
  isConnected: false,
  reconnectAttempts: 0
});

export const WebSocketProvider = ({ children, userId }) => {
  const [status, setStatus] = useState({
    isConnected: false,
    reconnectAttempts: 0
  });

  useEffect(() => {
    if (!userId) return;

    // Initialize WebSocket connection
    initializeWebSocket();

    // Set up connection status listener
    const unsubscribe = webSocketService.subscribe('connection', handleConnectionUpdate);

    return () => {
      unsubscribe();
      webSocketService.disconnect();
    };
  }, [userId]);

  const initializeWebSocket = async () => {
    try {
      await webSocketService.connect(userId);
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
      message.error('Failed to establish real-time connection');
    }
  };

  const handleConnectionUpdate = (data) => {
    setStatus({
      isConnected: ['connected', 'reconnected'].includes(data.status),
      reconnectAttempts: data.attempt || 0
    });

    // Show connection status messages
    switch (data.status) {
      case 'connected':
        message.success('Real-time connection established');
        break;
      case 'disconnected':
        message.warning('Real-time connection lost');
        break;
      case 'reconnected':
        message.success('Real-time connection restored');
        break;
      case 'reconnect_failed':
        message.error('Failed to restore connection');
        break;
      default:
        break;
    }
  };

  return (
    <WebSocketContext.Provider value={status}>
      {children}
    </WebSocketContext.Provider>
  );
};

// Hook to use WebSocket context
export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};