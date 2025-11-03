import React, { useState } from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Typography,
  InputNumber,
  Space,
  Alert,
  Divider
} from 'antd';
import { BankOutlined, WalletOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { transferService } from '../../services/TransferService';
import { bankService } from '../../services/BankService';
import styles from './TransferFunds.module.css';

const { Option } = Select;
const { Text } = Typography;

const TransferFunds = ({ wallet, onTransferComplete }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [transferType, setTransferType] = useState('wallet');
  const [transferFee, setTransferFee] = useState(null);

  const handleTransferTypeChange = (value) => {
    setTransferType(value);
    form.resetFields(['destination']);
    calculateFee(form.getFieldValue('amount'), value);
  };

  const calculateFee = async (amount, type) => {
    if (!amount) {
      setTransferFee(null);
      return;
    }

    try {
      const fee = await transferService.calculateTransferFee({
        amount,
        transferType: type,
        destinationType: type
      });
      setTransferFee(fee);
    } catch (error) {
      console.error('Error calculating fee:', error);
    }
  };

  const handleAmountChange = (value) => {
    calculateFee(value, transferType);
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      let result;
      
      if (transferType === 'wallet') {
        result = await transferService.transferToWallet({
          sourceWalletId: wallet.id,
          destinationWalletId: values.destination,
          amount: values.amount,
          description: values.description
        });
      } else {
        result = await transferService.transferToBank({
          walletId: wallet.id,
          bankCode: values.bankCode,
          accountNumber: values.destination,
          accountName: values.accountName,
          amount: values.amount,
          narration: values.description
        });
      }

      if (result) {
        onTransferComplete();
        form.resetFields();
        setTransferFee(null);
      }
    } catch (error) {
      console.error('Transfer error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.transferContainer}>
      <Card className={styles.transferCard}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className={styles.transferForm}
        >
          {/* Transfer Type Selection */}
          <Form.Item
            name="transferType"
            label="Transfer Type"
            initialValue="wallet"
          >
            <Select onChange={handleTransferTypeChange}>
              <Option value="wallet">
                <WalletOutlined /> Wallet Transfer
              </Option>
              <Option value="bank">
                <BankOutlined /> Bank Transfer
              </Option>
            </Select>
          </Form.Item>

          {/* Amount Input */}
          <Form.Item
            name="amount"
            label="Amount"
            rules={[
              { required: true, message: 'Please enter amount' },
              {
                validator: (_, value) => 
                  value && value <= wallet.availableBalance
                    ? Promise.resolve()
                    : Promise.reject('Insufficient balance')
              }
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              formatter={value => \`₦\${value}\`.replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',')}
              parser={value => value.replace(/₦\\s?|(,*)/g, '')}
              onChange={handleAmountChange}
              min={0}
              max={wallet.availableBalance}
            />
          </Form.Item>

          {/* Destination Input */}
          {transferType === 'wallet' ? (
            <Form.Item
              name="destination"
              label="Recipient Wallet ID"
              rules={[
                { required: true, message: 'Please enter recipient wallet ID' }
              ]}
            >
              <Input placeholder="Enter wallet ID" />
            </Form.Item>
          ) : (
            <>
              <Form.Item
                name="bankCode"
                label="Select Bank"
                rules={[
                  { required: true, message: 'Please select a bank' }
                ]}
              >
                <Select
                  showSearch
                  placeholder="Select bank"
                  optionFilterProp="children"
                >
                  {/* Bank options will be populated from API */}
                </Select>
              </Form.Item>

              <Form.Item
                name="destination"
                label="Account Number"
                rules={[
                  { required: true, message: 'Please enter account number' },
                  { len: 10, message: 'Account number must be 10 digits' }
                ]}
              >
                <Input placeholder="Enter account number" />
              </Form.Item>

              <Form.Item
                name="accountName"
                label="Account Name"
              >
                <Input placeholder="Account name will appear here" readOnly />
              </Form.Item>
            </>
          )}

          {/* Description/Narration */}
          <Form.Item
            name="description"
            label="Description"
            rules={[
              { required: true, message: 'Please enter a description' }
            ]}
          >
            <Input.TextArea placeholder="Enter transfer description" />
          </Form.Item>

          {/* Fee Display */}
          {transferFee && (
            <div className={styles.feeContainer}>
              <Divider />
              <Space direction="vertical" size="small">
                <Text>Transfer Fee: {transferFee.fee}</Text>
                {transferFee.vat > 0 && (
                  <Text>VAT: {transferFee.vat}</Text>
                )}
                <Text strong>
                  Total Amount: {transferFee.finalAmount}
                </Text>
              </Space>
              <Divider />
            </div>
          )}

          {/* Submit Button */}
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
            >
              Transfer Funds
            </Button>
          </Form.Item>
        </Form>

        {/* Transfer Limits Info */}
        <Alert
          message="Transfer Limits"
          description={
            <Space direction="vertical" size="small">
              <Text>Single Transfer: Up to ₦1,000,000</Text>
              <Text>Daily Limit: ₦5,000,000</Text>
            </Space>
          }
          type="info"
          showIcon
          icon={<InfoCircleOutlined />}
        />
      </Card>
    </div>
  );
};

export default TransferFunds;