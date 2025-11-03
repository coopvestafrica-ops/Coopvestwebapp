import React, { useState, useEffect } from 'react';
import {
  Card,
  List,
  Switch,
  Typography,
  Divider,
  TimePicker,
  Form,
  Button,
  Space,
  message
} from 'antd';
import {
  BellOutlined,
  ClockCircleOutlined,
  MailOutlined,
  MessageOutlined
} from '@ant-design/icons';
import { notificationService } from '../../services/NotificationService';
import styles from './NotificationPreferences.module.css';

const { Title, Text } = Typography;
const format = 'HH:mm';

const NotificationPreferences = () => {
  const [loading, setLoading] = useState(true);
  const [preferences, setPreferences] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const prefs = await notificationService.getPreferences();
      setPreferences(prefs);
      form.setFieldsValue({
        ...prefs,
        quietHours: [
          prefs.quietHours.start,
          prefs.quietHours.end
        ]
      });
    } catch (error) {
      console.error('Error loading preferences:', error);
      message.error('Failed to load notification preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (values) => {
    try {
      const [start, end] = values.quietHours || [];
      const updatedPreferences = {
        ...values,
        quietHours: {
          enabled: values.quietHoursEnabled,
          start,
          end
        }
      };
      
      await notificationService.updatePreferences(updatedPreferences);
      setPreferences(updatedPreferences);
      message.success('Preferences saved successfully');
    } catch (error) {
      console.error('Error saving preferences:', error);
      message.error('Failed to save preferences');
    }
  };

  const notificationTypes = [
    {
      key: 'payment_reminders',
      title: 'Payment Reminders',
      description: 'Get notified about upcoming payments and dues',
      icon: <BellOutlined />
    },
    {
      key: 'investment_updates',
      title: 'Investment Updates',
      description: 'Receive updates about your investment performance',
      icon: <BellOutlined />
    },
    {
      key: 'account_activity',
      title: 'Account Activity',
      description: 'Get notified about important account activities',
      icon: <BellOutlined />
    },
    {
      key: 'document_verification',
      title: 'Document Verification',
      description: 'Updates about your document verification status',
      icon: <BellOutlined />
    },
    {
      key: 'loan_updates',
      title: 'Loan Updates',
      description: 'Get notified about loan application status and updates',
      icon: <BellOutlined />
    }
  ];

  if (loading || !preferences) {
    return null;
  }

  return (
    <Card className={styles.preferencesCard}>
      <Title level={4}>Notification Preferences</Title>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={preferences}
      >
        <List
          itemLayout="horizontal"
          dataSource={notificationTypes}
          renderItem={item => (
            <List.Item
              actions={[
                <Form.Item
                  name={item.key}
                  valuePropName="checked"
                  noStyle
                >
                  <Switch />
                </Form.Item>
              ]}
            >
              <List.Item.Meta
                avatar={item.icon}
                title={item.title}
                description={item.description}
              />
            </List.Item>
          )}
        />

        <Divider />

        <Title level={5}>
          <Space>
            <ClockCircleOutlined />
            Quiet Hours
          </Space>
        </Title>

        <Space direction="vertical" className={styles.quietHours}>
          <Form.Item
            name="quietHoursEnabled"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="quietHours"
            label="Do not disturb between"
          >
            <TimePicker.RangePicker format={format} />
          </Form.Item>
        </Space>

        <Divider />

        <Title level={5}>Notification Channels</Title>

        <Space direction="vertical" className={styles.channels}>
          <Space>
            <Form.Item
              name="emailEnabled"
              valuePropName="checked"
              noStyle
            >
              <Switch />
            </Form.Item>
            <Space>
              <MailOutlined />
              <Text>Email Notifications</Text>
            </Space>
          </Space>

          <Space>
            <Form.Item
              name="smsEnabled"
              valuePropName="checked"
              noStyle
            >
              <Switch />
            </Form.Item>
            <Space>
              <MessageOutlined />
              <Text>SMS Notifications</Text>
            </Space>
          </Space>
        </Space>

        <Divider />

        <Form.Item>
          <Button type="primary" htmlType="submit">
            Save Preferences
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default NotificationPreferences;