import React, { useState, useEffect } from 'react';
import { Table, Tag, DatePicker, Space, Input, Select, Card, Typography } from 'antd';
import { SearchOutlined, FilterOutlined } from '@ant-design/icons';
import { walletService } from '../../services/WalletService';
import styles from './TransactionHistory.module.css';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Text } = Typography;

const TransactionHistory = ({ walletId, onTransactionClick }) => {
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [filters, setFilters] = useState({
    startDate: null,
    endDate: null,
    type: null,
    status: null,
    search: ''
  });

  useEffect(() => {
    if (walletId) {
      fetchTransactions();
    }
  }, [walletId, pagination.current, filters]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await walletService.getTransactionHistory(walletId, {
        page: pagination.current,
        limit: pagination.pageSize,
        ...filters
      });

      setTransactions(response.transactions);
      setPagination(prev => ({
        ...prev,
        total: response.pagination.total
      }));
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (newPagination, filters, sorter) => {
    setPagination(newPagination);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setPagination(prev => ({
      ...prev,
      current: 1
    }));
  };

  const getStatusTag = (status) => {
    const colors = {
      completed: 'success',
      pending: 'warning',
      failed: 'error',
      reversed: 'default'
    };

    return (
      <Tag color={colors[status.toLowerCase()] || 'default'}>
        {status}
      </Tag>
    );
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString(),
      width: '12%'
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: '12%',
      render: (type) => (
        <Text style={{ textTransform: 'capitalize' }}>
          {type.replace(/_/g, ' ')}
        </Text>
      )
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      width: '30%'
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      width: '15%',
      render: (amount, record) => (
        <Text 
          style={{ 
            color: record.isDebit() ? '#ff4d4f' : '#52c41a'
          }}
        >
          {record.getFormattedAmount()}
        </Text>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '12%',
      render: getStatusTag
    },
    {
      title: 'Reference',
      dataIndex: 'reference',
      key: 'reference',
      width: '19%'
    }
  ];

  return (
    <div className={styles.transactionHistory}>
      {/* Filters */}
      <Card className={styles.filtersCard}>
        <Space size="middle" className={styles.filters}>
          <RangePicker
            onChange={(dates) => {
              handleFilterChange('startDate', dates?.[0]?.toISOString());
              handleFilterChange('endDate', dates?.[1]?.toISOString());
            }}
          />

          <Select
            placeholder="Transaction Type"
            allowClear
            style={{ width: 150 }}
            onChange={(value) => handleFilterChange('type', value)}
          >
            <Option value="deposit">Deposit</Option>
            <Option value="withdrawal">Withdrawal</Option>
            <Option value="transfer">Transfer</Option>
            <Option value="payment">Payment</Option>
          </Select>

          <Select
            placeholder="Status"
            allowClear
            style={{ width: 120 }}
            onChange={(value) => handleFilterChange('status', value)}
          >
            <Option value="completed">Completed</Option>
            <Option value="pending">Pending</Option>
            <Option value="failed">Failed</Option>
            <Option value="reversed">Reversed</Option>
          </Select>

          <Input
            placeholder="Search transactions"
            prefix={<SearchOutlined />}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            style={{ width: 200 }}
          />
        </Space>
      </Card>

      {/* Transactions Table */}
      <Table
        columns={columns}
        dataSource={transactions}
        rowKey="id"
        pagination={pagination}
        onChange={handleTableChange}
        loading={loading}
        onRow={(record) => ({
          onClick: () => onTransactionClick(record)
        })}
        className={styles.transactionsTable}
        scroll={{ x: true }}
      />
    </div>
  );
};

export default TransactionHistory;