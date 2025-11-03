import React, { useState } from 'react';
import { Card, Typography, Button, Tooltip, Space } from 'antd';
import { EyeOutlined, EyeInvisibleOutlined, ReloadOutlined } from '@ant-design/icons';
import styles from './WalletBalance.module.css';

const { Title, Text } = Typography;

const WalletBalance = ({ wallet, onRefresh }) => {
  const [showBalance, setShowBalance] = useState(true);

  const toggleBalance = () => {
    setShowBalance(!showBalance);
  };

  const formatBalance = (amount) => {
    if (!showBalance) return '****';
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: wallet?.currency || 'NGN'
    }).format(amount);
  };

  return (
    <div className={styles.balanceContainer}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div className={styles.balanceHeader}>
          <Title level={5}>Wallet Balance</Title>
          <Space>
            <Tooltip title={showBalance ? 'Hide Balance' : 'Show Balance'}>
              <Button
                type="text"
                icon={showBalance ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                onClick={toggleBalance}
              />
            </Tooltip>
            <Tooltip title="Refresh Balance">
              <Button
                type="text"
                icon={<ReloadOutlined />}
                onClick={onRefresh}
              />
            </Tooltip>
          </Space>
        </div>

        <div className={styles.balanceInfo}>
          <Title level={2} className={styles.mainBalance}>
            {formatBalance(wallet?.balance || 0)}
          </Title>

          <div className={styles.balanceDetails}>
            <div className={styles.balanceRow}>
              <Text type="secondary">Available Balance</Text>
              <Text strong>{formatBalance(wallet?.availableBalance || 0)}</Text>
            </div>
            
            {wallet?.holdBalance > 0 && (
              <div className={styles.balanceRow}>
                <Text type="secondary">Hold Balance</Text>
                <Text type="warning" strong>
                  {formatBalance(wallet?.holdBalance || 0)}
                </Text>
              </div>
            )}
          </div>
        </div>

        <div className={styles.walletStatus}>
          <Text
            type={wallet?.isActive() ? 'success' : 'danger'}
            className={styles.statusText}
          >
            {wallet?.status?.toUpperCase()}
          </Text>
          {wallet?.type && (
            <Text type="secondary" className={styles.walletType}>
              {wallet.type} Wallet
            </Text>
          )}
        </div>
      </Space>
    </div>
  );
};

export default WalletBalance;