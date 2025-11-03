export class NotificationItem {
  constructor({
    id,
    type,
    title,
    message,
    data,
    isRead = false,
    createdAt
  }) {
    this.id = id;
    this.type = type;
    this.title = title;
    this.message = message;
    this.data = data;
    this.isRead = isRead;
    this.createdAt = new Date(createdAt);
  }

  static fromJson(json) {
    return new NotificationItem({
      id: json.id,
      type: json.type,
      title: json.title,
      message: json.message,
      data: json.data,
      isRead: json.isRead,
      createdAt: json.createdAt
    });
  }

  toJson() {
    return {
      id: this.id,
      type: this.type,
      title: this.title,
      message: this.message,
      data: this.data,
      isRead: this.isRead,
      createdAt: this.createdAt.toISOString()
    };
  }

  // Get appropriate icon based on notification type
  getIcon() {
    switch (this.type) {
      case 'payment_reminder':
        return 'bell';
      case 'investment_update':
        return 'chart-line';
      case 'account_activity':
        return 'user-circle';
      case 'document_verification':
        return 'file-check';
      case 'loan_update':
        return 'money-bill';
      case 'system_notification':
        return 'info-circle';
      default:
        return 'bell';
    }
  }

  // Get color scheme based on notification type
  getColor() {
    switch (this.type) {
      case 'payment_reminder':
        return 'warning';
      case 'investment_update':
        return 'success';
      case 'account_activity':
        return 'info';
      case 'document_verification':
        return 'processing';
      case 'loan_update':
        return 'primary';
      case 'system_notification':
        return 'default';
      default:
        return 'default';
    }
  }

  // Get formatted timestamp
  getFormattedTime() {
    const now = new Date();
    const diff = now.getTime() - this.createdAt.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) {
      return 'Just now';
    } else if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else if (days < 7) {
      return `${days}d ago`;
    } else {
      return this.createdAt.toLocaleDateString();
    }
  }
}