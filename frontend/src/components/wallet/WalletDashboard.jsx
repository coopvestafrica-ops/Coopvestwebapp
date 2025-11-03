import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Tabs, message } from 'antd';
import { WalletOutlined, BankOutlined, SwapOutlined } from '@ant-design/icons';
import { walletService } from '../../services/WalletService';
import WalletBalance from './WalletBalance';
import TransactionHistory from './TransactionHistory';
import TransferFunds from './TransferFunds';
import FundWallet from './FundWallet';
import QuickActions from './QuickActions';
import styles from './WalletDashboard.module.css';

const { TabPane } = Tabs;

const WalletDashboard = () => {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchWalletData();
  }, [refreshKey]);

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem('userId'); // Get from auth context in production
      const walletData = await walletService.getWallet(userId);
      setWallet(walletData);
    } catch (error) {
      message.error('Failed to fetch wallet data');
      console.error('Error fetching wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleTransactionComplete = () => {
    handleRefresh();
    message.success('Transaction completed successfully');
  };

  return (
    <div className={styles.dashboardContainer}>
      <Row gutter={[24, 24]}>
        {/* Wallet Balance Card */}
        <Col xs={24} lg={8}>
          <Card 
            className={styles.balanceCard}
            loading={loading}
          >
            <WalletBalance 
              wallet={wallet} 
              onRefresh={handleRefresh}
            />
          </Card>
        </Col>

        {/* Quick Actions Card */}
        <Col xs={24} lg={16}>
          <Card className={styles.quickActionsCard}>
            <QuickActions onActionComplete={handleTransactionComplete} />
          </Card>
        </Col>
      </Row>

      <Card className={styles.mainCard}>
        <Tabs defaultActiveKey="transactions">
          <TabPane 
            tab={
              <span>
                <WalletOutlined />
                Transactions
              </span>
            }
            key="transactions"
          >
            <TransactionHistory 
              walletId={wallet?.id}
              onTransactionClick={(tx) => {
                // Handle transaction click - show details modal
              }}
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                <SwapOutlined />
                Transfer
              </span>
            }
            key="transfer"
          >
            <TransferFunds
              wallet={wallet}
              onTransferComplete={handleTransactionComplete}
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                <BankOutlined />
                Fund Wallet
              </span>
            }
            key="fund"
          >
            <FundWallet
              wallet={wallet}
              onFundingComplete={handleTransactionComplete}
            />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default WalletDashboard;