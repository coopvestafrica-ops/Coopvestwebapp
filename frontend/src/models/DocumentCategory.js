export class DocumentCategory {
  constructor({
    id,
    name,
    description,
    icon,
    validFileTypes,
    maxFileSize,
    requiresVerification,
    requiresExpiry,
    requiresSignature,
    metadata = {}
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.icon = icon;
    this.validFileTypes = validFileTypes;
    this.maxFileSize = maxFileSize;
    this.requiresVerification = requiresVerification;
    this.requiresExpiry = requiresExpiry;
    this.requiresSignature = requiresSignature;
    this.metadata = metadata;
  }

  static fromJson(json) {
    return new DocumentCategory({
      id: json.id,
      name: json.name,
      description: json.description,
      icon: json.icon,
      validFileTypes: json.validFileTypes,
      maxFileSize: json.maxFileSize,
      requiresVerification: json.requiresVerification,
      requiresExpiry: json.requiresExpiry,
      requiresSignature: json.requiresSignature,
      metadata: json.metadata
    });
  }

  toJson() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      icon: this.icon,
      validFileTypes: this.validFileTypes,
      maxFileSize: this.maxFileSize,
      requiresVerification: this.requiresVerification,
      requiresExpiry: this.requiresExpiry,
      requiresSignature: this.requiresSignature,
      metadata: this.metadata
    };
  }

  isFileTypeValid(fileType) {
    return this.validFileTypes.some(type =>
      fileType.toLowerCase().includes(type.toLowerCase())
    );
  }

  isFileSizeValid(fileSize) {
    return fileSize <= this.maxFileSize;
  }

  getFormattedMaxSize() {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (this.maxFileSize === 0) return '0 Byte';
    const i = parseInt(Math.floor(Math.log(this.maxFileSize) / Math.log(1024)));
    return Math.round(this.maxFileSize / Math.pow(1024, i), 2) + ' ' + sizes[i];
  }
}

// Predefined document categories
export const DEFAULT_CATEGORIES = [
  {
    id: 'identity',
    name: 'Identity Documents',
    description: 'Government-issued identification documents',
    icon: 'id-card',
    validFileTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    maxFileSize: 5 * 1024 * 1024, // 5MB
    requiresVerification: true,
    requiresExpiry: true,
    requiresSignature: false,
    metadata: {
      requiredFields: ['documentNumber', 'issuingAuthority', 'issuanceDate']
    }
  },
  {
    id: 'address_proof',
    name: 'Address Proof',
    description: 'Documents proving current residential address',
    icon: 'home',
    validFileTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    maxFileSize: 5 * 1024 * 1024,
    requiresVerification: true,
    requiresExpiry: true,
    requiresSignature: false,
    metadata: {
      requiredFields: ['addressType', 'issueDate']
    }
  },
  {
    id: 'income_proof',
    name: 'Income Proof',
    description: 'Salary slips, tax returns, or other income documents',
    icon: 'dollar',
    validFileTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    maxFileSize: 10 * 1024 * 1024,
    requiresVerification: true,
    requiresExpiry: false,
    requiresSignature: false,
    metadata: {
      requiredFields: ['incomeType', 'period']
    }
  },
  {
    id: 'bank_statement',
    name: 'Bank Statements',
    description: 'Bank account statements',
    icon: 'bank',
    validFileTypes: ['application/pdf'],
    maxFileSize: 10 * 1024 * 1024,
    requiresVerification: true,
    requiresExpiry: false,
    requiresSignature: false,
    metadata: {
      requiredFields: ['bankName', 'accountType', 'period']
    }
  },
  {
    id: 'agreements',
    name: 'Agreements',
    description: 'Contracts and legal agreements',
    icon: 'file-text',
    validFileTypes: ['application/pdf'],
    maxFileSize: 15 * 1024 * 1024,
    requiresVerification: true,
    requiresExpiry: false,
    requiresSignature: true,
    metadata: {
      requiredFields: ['agreementType', 'effectiveDate']
    }
  },
  {
    id: 'certificates',
    name: 'Certificates',
    description: 'Educational and professional certificates',
    icon: 'trophy',
    validFileTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    maxFileSize: 5 * 1024 * 1024,
    requiresVerification: true,
    requiresExpiry: false,
    requiresSignature: false,
    metadata: {
      requiredFields: ['certificateType', 'issueDate', 'issuingAuthority']
    }
  }
];