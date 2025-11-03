import React, { useState } from 'react';
import {
  Upload,
  Button,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Card,
  Space,
  Typography,
  Tooltip
} from 'antd';
import {
  UploadOutlined,
  InfoCircleOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { documentService } from '../../services/DocumentService';
import styles from './DocumentUpload.module.css';

const { Text } = Typography;
const { Option } = Select;

const DocumentUpload = ({ onUploadComplete }) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (values) => {
    if (fileList.length === 0) {
      message.error('Please select a file to upload');
      return;
    }

    setUploading(true);
    try {
      const file = fileList[0];
      const metadata = {
        category: values.category,
        description: values.description,
        expiryDate: values.expiryDate?.toISOString(),
        tags: values.tags
      };

      await documentService.uploadDocument(file, metadata);
      message.success('Document uploaded successfully');
      setFileList([]);
      form.resetFields();
      onUploadComplete?.();
    } catch (error) {
      console.error('Upload error:', error);
      message.error('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const uploadProps = {
    beforeUpload: (file) => {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        message.error('File must be smaller than 10MB');
        return false;
      }

      // Check file type
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      if (!allowedTypes.includes(file.type)) {
        message.error('Unsupported file type');
        return false;
      }

      setFileList([file]);
      return false; // Prevent auto upload
    },
    fileList,
    onRemove: () => {
      setFileList([]);
    }
  };

  const documentTypes = documentService.getDocumentTypes();

  return (
    <Card className={styles.uploadCard}>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleUpload}
      >
        <Form.Item>
          <Upload.Dragger {...uploadProps} className={styles.uploader}>
            <p className="ant-upload-drag-icon">
              <UploadOutlined />
            </p>
            <p className="ant-upload-text">
              Click or drag file to this area to upload
            </p>
            <p className="ant-upload-hint">
              Support for PDF, JPEG, PNG, and Word documents. Max file size: 10MB
            </p>
          </Upload.Dragger>
        </Form.Item>

        <Form.Item
          name="category"
          label="Document Category"
          rules={[{ required: true, message: 'Please select document category' }]}
        >
          <Select placeholder="Select document category">
            {documentTypes.map(type => (
              <Option key={type} value={type}>
                {type.split('_').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, message: 'Please enter document description' }]}
        >
          <Input.TextArea rows={4} />
        </Form.Item>

        <Form.Item
          name="expiryDate"
          label={
            <Space>
              Expiry Date
              <Tooltip title="Set this if the document has an expiration date">
                <InfoCircleOutlined />
              </Tooltip>
            </Space>
          }
        >
          <DatePicker
            style={{ width: '100%' }}
            format="YYYY-MM-DD"
            placeholder="Select expiry date"
            suffixIcon={<CalendarOutlined />}
          />
        </Form.Item>

        <Form.Item
          name="tags"
          label="Tags"
        >
          <Select
            mode="tags"
            style={{ width: '100%' }}
            placeholder="Add tags"
            tokenSeparators={[',']}
          />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={uploading}
            block
          >
            Upload Document
          </Button>
        </Form.Item>

        <Text type="secondary" className={styles.note}>
          Note: All uploaded documents will be reviewed for verification. You will be
          notified once the verification is complete.
        </Text>
      </Form>
    </Card>
  );
};

export default DocumentUpload;