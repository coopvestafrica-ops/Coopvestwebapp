import React, { useState, useEffect } from 'react';
import {
  List,
  Card,
  Space,
  Button,
  Tag,
  Typography,
  Modal,
  message,
  Tooltip,
  Badge,
  Empty
} from 'antd';
import {
  FileOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { documentService } from '../../services/DocumentService';
import { Document } from '../../models/Document';
import styles from './DocumentList.module.css';

const { Text, Title } = Typography;
const { confirm } = Modal;

const DocumentList = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    loadDocuments();

    // Subscribe to document updates
    const unsubscribe = webSocketService.subscribe('document_update', handleDocumentUpdate);
    return () => unsubscribe();
  }, [selectedCategory, selectedStatus]);

  const handleDocumentUpdate = (data) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === data.documentId ? Document.fromJson(data) : doc
    ));
  };

  const loadDocuments = async () => {
    try {
      const filters = {
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined
      };
      
      const response = await documentService.getUserDocuments(filters);
      setDocuments(response.documents.map(doc => Document.fromJson(doc)));
    } catch (error) {
      console.error('Error loading documents:', error);
      message.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (document) => {
    try {
      const blob = await documentService.downloadDocument(document.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', document.fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error('Error downloading document:', error);
      message.error('Failed to download document');
    }
  };

  const handleDelete = (document) => {
    confirm({
      title: 'Are you sure you want to delete this document?',
      icon: <ExclamationCircleOutlined />,
      content: 'This action cannot be undone.',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk: async () => {
        try {
          await documentService.deleteDocument(document.id);
          message.success('Document deleted successfully');
          loadDocuments();
        } catch (error) {
          console.error('Error deleting document:', error);
          message.error('Failed to delete document');
        }
      }
    });
  };

  const handleRequestVerification = async (document) => {
    try {
      await documentService.requestVerification(document.id);
      message.success('Verification request submitted');
      loadDocuments();
    } catch (error) {
      console.error('Error requesting verification:', error);
      message.error('Failed to request verification');
    }
  };

  const getStatusBadge = (document) => {
    const status = document.status;
    switch (status) {
      case 'verified':
        return (
          <Badge
            status="success"
            text={
              <Space>
                <CheckCircleOutlined />
                Verified
              </Space>
            }
          />
        );
      case 'pending':
        return (
          <Badge
            status="processing"
            text={
              <Space>
                <ClockCircleOutlined />
                Pending
              </Space>
            }
          />
        );
      case 'under_review':
        return (
          <Badge
            status="warning"
            text={
              <Space>
                <ClockCircleOutlined />
                Under Review
              </Space>
            }
          />
        );
      case 'rejected':
        return (
          <Badge
            status="error"
            text={
              <Space>
                <CloseCircleOutlined />
                Rejected
              </Space>
            }
          />
        );
      case 'expired':
        return (
          <Badge
            status="default"
            text={
              <Space>
                <ExclamationCircleOutlined />
                Expired
              </Space>
            }
          />
        );
      default:
        return (
          <Badge
            status="default"
            text={status}
          />
        );
    }
  };

  const renderDocumentActions = (document) => {
    const actions = [
      <Tooltip title="Download">
        <Button
          type="text"
          icon={<DownloadOutlined />}
          onClick={() => handleDownload(document)}
        />
      </Tooltip>,
      <Tooltip title="Preview">
        <Button
          type="text"
          icon={<EyeOutlined />}
          onClick={() => window.open(URL.createObjectURL(document), '_blank')}
        />
      </Tooltip>,
      <Tooltip title="Delete">
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(document)}
        />
      </Tooltip>
    ];

    if (document.status === 'rejected' || document.status === 'expired') {
      actions.unshift(
        <Button
          type="link"
          onClick={() => handleRequestVerification(document)}
        >
          Request Verification
        </Button>
      );
    }

    return actions;
  };

  if (loading) {
    return null;
  }

  return (
    <Card className={styles.documentsCard}>
      <Space direction="vertical" style={{ width: '100%' }}>
        <Title level={4}>My Documents</Title>

        <Space className={styles.filters}>
          <Select
            value={selectedCategory}
            onChange={setSelectedCategory}
            style={{ width: 200 }}
          >
            <Option value="all">All Categories</Option>
            {documentService.getDocumentTypes().map(type => (
              <Option key={type} value={type}>
                {type.split('_').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </Option>
            ))}
          </Select>

          <Select
            value={selectedStatus}
            onChange={setSelectedStatus}
            style={{ width: 200 }}
          >
            <Option value="all">All Status</Option>
            {documentService.getDocumentStatus().map(status => (
              <Option key={status} value={status}>
                {status.split('_').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </Option>
            ))}
          </Select>
        </Space>

        {documents.length === 0 ? (
          <Empty
            description="No documents found"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <List
            dataSource={documents}
            renderItem={document => (
              <List.Item
                key={document.id}
                actions={renderDocumentActions(document)}
              >
                <List.Item.Meta
                  avatar={
                    <FileOutlined className={styles.documentIcon} />
                  }
                  title={
                    <Space>
                      {document.fileName}
                      {document.isExpired() && (
                        <Tag color="red">Expired</Tag>
                      )}
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size="small">
                      <Text type="secondary">
                        Category: {document.category.split('_').map(word => 
                          word.charAt(0).toUpperCase() + word.slice(1)
                        ).join(' ')}
                      </Text>
                      <Text type="secondary">
                        Size: {document.getFormattedSize()}
                      </Text>
                      <Text type="secondary">
                        Uploaded: {document.createdAt.toLocaleDateString()}
                      </Text>
                      {document.expiryDate && (
                        <Text type="secondary">
                          Expires: {document.expiryDate.toLocaleDateString()}
                          {document.getDaysUntilExpiry() <= 30 && (
                            <Tag color="orange" style={{ marginLeft: 8 }}>
                              Expires in {document.getDaysUntilExpiry()} days
                            </Tag>
                          )}
                        </Text>
                      )}
                    </Space>
                  }
                />
                {getStatusBadge(document)}
              </List.Item>
            )}
          />
        )}
      </Space>
    </Card>
  );
};

export default DocumentList;