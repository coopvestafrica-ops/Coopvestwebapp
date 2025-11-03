class Ticket {
  constructor({
    id = '',
    title = '',
    description = '',
    status = 'open',
    priority = 'medium',
    category = 'general',
    userId = '',
    createdAt = null,
    updatedAt = null,
    assignedTo = null,
    attachments = []
  }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.status = status;
    this.priority = priority;
    this.category = category;
    this.userId = userId;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
    this.assignedTo = assignedTo;
    this.attachments = attachments;
  }

  static fromJson(json) {
    return new Ticket({
      id: json.id,
      title: json.title,
      description: json.description,
      status: json.status,
      priority: json.priority,
      category: json.category,
      userId: json.userId,
      createdAt: json.createdAt ? new Date(json.createdAt) : null,
      updatedAt: json.updatedAt ? new Date(json.updatedAt) : null,
      assignedTo: json.assignedTo,
      attachments: json.attachments || []
    });
  }

  toJson() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      status: this.status,
      priority: this.priority,
      category: this.category,
      userId: this.userId,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
      assignedTo: this.assignedTo,
      attachments: this.attachments
    };
  }

  static get STATUS() {
    return {
      OPEN: 'open',
      IN_PROGRESS: 'in_progress',
      RESOLVED: 'resolved',
      CLOSED: 'closed'
    };
  }

  static get PRIORITY() {
    return {
      LOW: 'low',
      MEDIUM: 'medium',
      HIGH: 'high',
      URGENT: 'urgent'
    };
  }

  static get CATEGORY() {
    return {
      GENERAL: 'general',
      TECHNICAL: 'technical',
      BILLING: 'billing',
      LOAN: 'loan',
      SAVINGS: 'savings',
      ACCOUNT: 'account'
    };
  }
}