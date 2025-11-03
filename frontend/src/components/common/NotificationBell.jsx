import React, { useState, useEffect } from 'react';
import {
  Badge,
  Dropdown,
  Space,
  Typography,
  Empty,
  Spin,
  Button,
  List,
  Avatar
} from 'antd';
import { BellOutlined, CheckOutlined } from '@ant-design/icons';
import { notificationService } from '../../services/NotificationService';
import styles from './NotificationBell.module.css';

const { Text } = Typography;

const NotificationBell = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize notifications
    loadNotifications();

    // Set up real-time listener
    const unsubscribe = notificationService.addListener(handleNewNotification);
    return () => unsubscribe();
  }, []);

  const loadNotifications = async () => {
    try {
      await notificationService.fetchNotifications();
      setNotifications(notificationService.notifications);
      setUnreadCount(notificationService.getUnreadCount());
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewNotification = (notification) => {
    if (notification) {
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(notificationService.getUnreadCount());
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setUnreadCount(0);
      setNotifications([...notificationService.notifications]);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await notificationService.markAsRead(notification.id);
        setUnreadCount(notificationService.getUnreadCount());
        setNotifications([...notificationService.notifications]);
      }

      // Handle notification click based on type
      switch (notification.type) {
        case 'payment_reminder':
          // Navigate to payments
          break;
        case 'investment_update':
          // Navigate to investments
          break;
        case 'document_verification':
          // Navigate to documents
          break;
        case 'loan_update':
          // Navigate to loans
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Error handling notification click:', error);
    }
  };

  const menu = (
    <div className={styles.notificationDropdown}>
      <div className={styles.header}>
        <Text strong>Notifications</Text>
        {unreadCount > 0 && (
          <Button
            type="link"
            size="small"
            onClick={handleMarkAllRead}
            icon={<CheckOutlined />}
          >
            Mark all as read
          </Button>
        )}
      </div>

      <div className={styles.content}>
        {loading ? (
          <div className={styles.loadingContainer}>
            <Spin />
          </div>
        ) : notifications.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No notifications"
          />
        ) : (
          <List
            dataSource={notifications}
            renderItem={(item) => (
              <List.Item
                onClick={() => handleNotificationClick(item)}
                className={!item.isRead ? styles.unread : ''}
              >
                <List.Item.Meta
                  avatar={
                    <Avatar
                      icon={item.getIcon()}
                      className={styles[item.getColor()]}
                    />
                  }
                  title={item.title}
                  description={item.message}
                />
                <Text type="secondary" className={styles.timestamp}>
                  {item.getFormattedTime()}
                </Text>
              </List.Item>
            )}
          />
        )}
      </div>
    </div>
  );

  return (
    <Dropdown
      overlay={menu}
      trigger={['click']}
      placement="bottomRight"
      overlayClassName={styles.notificationBellDropdown}
    >
      <div className={styles.bellContainer}>
        <Badge count={unreadCount} offset={[-2, 2]}>
          <Space className={styles.bell}>
            <BellOutlined className={styles.bellIcon} />
          </Space>
        </Badge>
      </div>
    </Dropdown>
  );
};

export default NotificationBell;