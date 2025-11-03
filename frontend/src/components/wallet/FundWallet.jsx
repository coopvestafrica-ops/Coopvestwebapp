import React, { useState, useEffect } from 'react';
import {
  Card,
  Tabs,
  Form,
  Input,
  Button,
  Select,
  InputNumber,
  Alert,
  Space,
  Typography,
  Modal
} from 'antd';
import {
  CreditCardOutlined,
  BankOutlined,
  QrcodeOutlined,
  MobileOutlined
} from '@ant-design/icons';
import { walletService } from '../../services/WalletService';
import { paymentService } from '../../services/PaymentService';
import styles from './FundWallet.module.css';

const { TabPane } = Tabs;
const { Option } = Select;
const { Text, Title } = Typography;

const FundWallet = ({ wallet, onFundingComplete }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [transferDetails, setTransferDetails] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      const methods = await paymentService.getPaymentMethods();
      setPaymentMethods(methods);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const response = await walletService.fundWallet(wallet.id, {
        amount: values.amount,
        currency: wallet.currency,
        paymentMethod: selectedMethod,
        metadata: {
          paymentType: values.paymentType
        }
      });

      if (response.paymentData) {
        if (selectedMethod === 'card') {
          setShowPaymentModal(true);
          // Initialize card payment modal with response.paymentData
        } else if (selectedMethod === 'bank_transfer') {
          setTransferDetails(response.paymentData);
        } else if (selectedMethod === 'ussd') {
          // Show USSD code modal
          Modal.info({
            title: 'USSD Code',
            content: (
              <div>
                <Text>Dial the code below to complete payment:</Text>
                <Title level={3}>{response.paymentData.ussdCode}</Title>
              </div>
            )
          });
        }
      }

      onFundingComplete();
    } catch (error) {
      console.error('Funding error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderTransferDetails = () => {
    if (!transferDetails) return null;

    return (
      <Card className={styles.transferDetails}>
        <Space direction="vertical" size="large">
          <div>
            <Text type="secondary">Bank Name</Text>
            <Title level={4}>{transferDetails.bankName}</Title>
          </div>
          <div>
            <Text type="secondary">Account Number</Text>
            <Title level={4}>{transferDetails.accountNumber}</Title>
          </div>
          <div>
            <Text type="secondary">Account Name</Text>
            <Title level={4}>{transferDetails.accountName}</Title>
          </div>
          <Alert
            message="Important"
            description="Please use the reference number as transfer narration for quick processing"
            type="warning"
            showIcon
          />
          <div>
            <Text type="secondary">Reference Number</Text>
            <Title level={4}>{transferDetails.reference}</Title>
            <Button type="link" onClick={() => {
              navigator.clipboard.writeText(transferDetails.reference);
            }}>
              Copy Reference
            </Button>
          </div>
        </Space>
      </Card>
    );
  };

  return (
    <div className={styles.fundWalletContainer}>
      <Tabs defaultActiveKey="card">
        <TabPane
          tab={
            <span>
              <CreditCardOutlined />
              Card Payment
            </span>
          }
          key="card"
        >
          <FundingForm
            form={form}
            loading={loading}
            onSubmit={handleSubmit}
            paymentType="card"
            setSelectedMethod={setSelectedMethod}
          />
        </TabPane>

        <TabPane
          tab={
            <span>
              <BankOutlined />
              Bank Transfer
            </span>
          }
          key="transfer"
        >
          {transferDetails ? (
            renderTransferDetails()
          ) : (
            <FundingForm
              form={form}
              loading={loading}
              onSubmit={handleSubmit}
              paymentType="bank_transfer"
              setSelectedMethod={setSelectedMethod}
            />
          )}
        </TabPane>

        <TabPane
          tab={
            <span>
              <MobileOutlined />
              USSD
            </span>
          }
          key="ussd"
        >
          <FundingForm
            form={form}
            loading={loading}
            onSubmit={handleSubmit}
            paymentType="ussd"
            setSelectedMethod={setSelectedMethod}
          />
        </TabPane>

        <TabPane
          tab={
            <span>
              <QrcodeOutlined />
              QR Code
            </span>
          }
          key="qr"
        >
          <FundingForm
            form={form}
            loading={loading}
            onSubmit={handleSubmit}
            paymentType="qr"
            setSelectedMethod={setSelectedMethod}
          />
        </TabPane>
      </Tabs>

      {/* Payment Modal for Card Payments */}
      <Modal
        title="Card Payment"
        visible={showPaymentModal}
        onCancel={() => setShowPaymentModal(false)}
        footer={null}
        destroyOnClose
      >
        {/* Implement card payment form or embed payment gateway iframe */}
      </Modal>
    </div>
  );
};

// Sub-component for the funding form
const FundingForm = ({ form, loading, onSubmit, paymentType, setSelectedMethod }) => {
  useEffect(() => {
    setSelectedMethod(paymentType);
  }, [paymentType, setSelectedMethod]);

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onSubmit}
      className={styles.fundingForm}
    >
      <Form.Item
        name="amount"
        label="Amount"
        rules={[
          { required: true, message: 'Please enter amount' },
          { type: 'number', min: 100, message: 'Minimum amount is ₦100' }
        ]}
      >
        <InputNumber
          style={{ width: '100%' }}
          formatter={value => `₦${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          parser={value => value.replace(/₦\\s?|(,*)/g, '')}
          min={100}
        />
      </Form.Item>

      {paymentType === 'ussd' && (
        <Form.Item
          name="bank"
          label="Select Bank"
          rules={[
            { required: true, message: 'Please select your bank' }
          ]}
        >
          <Select placeholder="Select your bank">
            <Option value="044">Access Bank</Option>
            <Option value="057">Zenith Bank</Option>
            <Option value="058">GTBank</Option>
            {/* Add more banks */}
          </Select>
        </Form.Item>
      )}

      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          block
        >
          Proceed to Payment
        </Button>
      </Form.Item>

      <Alert
        message="Secure Payment"
        description="All payments are secure and encrypted. Your card details are not stored on our servers."
        type="info"
        showIcon
      />
    </Form>
  );
};

export default FundWallet;