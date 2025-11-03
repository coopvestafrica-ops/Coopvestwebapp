export class Document {
  constructor({
    id,
    userId,
    fileName,
    fileType,
    fileSize,
    category,
    status,
    metadata,
    verificationStatus,
    verifiedAt,
    verifiedBy,
    rejectionReason,
    signature,
    expiryDate,
    expiryNotifications,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.fileName = fileName;
    this.fileType = fileType;
    this.fileSize = fileSize;
    this.category = category;
    this.status = status;
    this.metadata = metadata || {};
    this.verificationStatus = verificationStatus;
    this.verifiedAt = verifiedAt ? new Date(verifiedAt) : null;
    this.verifiedBy = verifiedBy;
    this.rejectionReason = rejectionReason;
    this.signature = signature;
    this.expiryDate = expiryDate ? new Date(expiryDate) : null;
    this.expiryNotifications = expiryNotifications || {};
    this.createdAt = new Date(createdAt);
    this.updatedAt = new Date(updatedAt);
  }

  static fromJson(json) {
    return new Document({
      id: json.id,
      userId: json.userId,
      fileName: json.fileName,
      fileType: json.fileType,
      fileSize: json.fileSize,
      category: json.category,
      status: json.status,
      metadata: json.metadata,
      verificationStatus: json.verificationStatus,
      verifiedAt: json.verifiedAt,
      verifiedBy: json.verifiedBy,
      rejectionReason: json.rejectionReason,
      signature: json.signature,
      expiryDate: json.expiryDate,
      expiryNotifications: json.expiryNotifications,
      createdAt: json.createdAt,
      updatedAt: json.updatedAt
    });
  }

  toJson() {
    return {
      id: this.id,
      userId: this.userId,
      fileName: this.fileName,
      fileType: this.fileType,
      fileSize: this.fileSize,
      category: this.category,
      status: this.status,
      metadata: this.metadata,
      verificationStatus: this.verificationStatus,
      verifiedAt: this.verifiedAt?.toISOString(),
      verifiedBy: this.verifiedBy,
      rejectionReason: this.rejectionReason,
      signature: this.signature,
      expiryDate: this.expiryDate?.toISOString(),
      expiryNotifications: this.expiryNotifications,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  // Get formatted file size
  getFormattedSize() {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (this.fileSize === 0) return '0 Byte';
    const i = parseInt(Math.floor(Math.log(this.fileSize) / Math.log(1024)));
    return Math.round(this.fileSize / Math.pow(1024, i), 2) + ' ' + sizes[i];
  }

  // Get document icon based on file type
  getIcon() {
    const type = this.fileType.toLowerCase();
    if (type.includes('pdf')) return 'file-pdf';
    if (type.includes('image')) return 'file-image';
    if (type.includes('word')) return 'file-word';
    if (type.includes('excel')) return 'file-excel';
    return 'file';
  }

  // Get status color
  getStatusColor() {
    switch (this.status) {
      case 'verified':
        return 'success';
      case 'pending':
        return 'processing';
      case 'under_review':
        return 'warning';
      case 'rejected':
        return 'error';
      case 'expired':
        return 'default';
      default:
        return 'default';
    }
  }

  // Check if document is expired
  isExpired() {
    if (!this.expiryDate) return false;
    return new Date() > this.expiryDate;
  }

  // Get days until expiry
  getDaysUntilExpiry() {
    if (!this.expiryDate) return null;
    const diff = this.expiryDate.getTime() - new Date().getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  }

  // Get verification status text
  getVerificationStatusText() {
    switch (this.verificationStatus) {
      case 'pending':
        return 'Pending Verification';
      case 'in_progress':
        return 'Verification in Progress';
      case 'verified':
        return 'Verified';
      case 'rejected':
        return 'Verification Rejected';
      default:
        return 'Not Submitted';
    }
  }
}