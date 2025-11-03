import React from 'react';
import { Row, Col, Button, Typography, Space } from 'antd';
import {
  BankOutlined,
  SwapOutlined,
  WalletOutlined,
  QrcodeOutlined,
  HistoryOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import styles from './QuickActions.module.css';

const { Text } = Typography;

const QuickActions = ({ onActionComplete }) => {
  const quickActions = [
    {
      icon: <BankOutlined />,
      title: 'Fund Wallet',
      onClick: () => {
        // Handle fund wallet action
      }
    },
    {
      icon: <SwapOutlined />,
      title: 'Transfer',
      onClick: () => {
        // Handle transfer action
      }
    },
    {
      icon: <WalletOutlined />,
      title: 'Withdraw',
      onClick: () => {
        // Handle withdrawal action
      }
    },
    {
      icon: <QrcodeOutlined />,
      title: 'Generate QR',
      onClick: () => {
        // Handle QR code generation
      }
    },
    {
      icon: <HistoryOutlined />,
      title: 'History',
      onClick: () => {
        // Handle transaction history action
      }
    },
    {
      icon: <FileTextOutlined />,
      title: 'Statement',
      onClick: () => {
        // Handle statement generation
      }
    }
  ];

  return (
    <div className={styles.quickActionsContainer}>
      <Text strong className={styles.sectionTitle}>Quick Actions</Text>
      <Row gutter={[16, 16]} className={styles.actionGrid}>
        {quickActions.map((action, index) => (
          <Col xs={12} sm={8} md={4} key={index}>
            <Button
              type="text"
              className={styles.actionButton}
              onClick={action.onClick}
            >
              <Space direction="vertical" size="small" align="center">
                {action.icon}
                <Text>{action.title}</Text>
              </Space>
            </Button>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default QuickActions;