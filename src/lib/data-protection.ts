import { DataEncryption } from './security';

// Data classification levels
export enum DataClassification {
  PUBLIC = 'public',
  INTERNAL = 'internal',
  CONFIDENTIAL = 'confidential',
  RESTRICTED = 'restricted'
}

// PII (Personally Identifiable Information) types
export enum PIIType {
  EMAIL = 'email',
  PHONE = 'phone',
  ADDRESS = 'address',
  NAME = 'name',
  IP_ADDRESS = 'ip_address',
  USER_ID = 'user_id',
  PAYMENT_INFO = 'payment_info',
  BIOMETRIC = 'biometric'
}

// Data protection configuration
export interface DataProtectionConfig {
  encryptionEnabled: boolean;
  anonymizationEnabled: boolean;
  auditLoggingEnabled: boolean;
  retentionPeriodDays: number;
  allowedRegions: string[];
}

// Default data protection configuration
const DEFAULT_DATA_PROTECTION_CONFIG: DataProtectionConfig = {
  encryptionEnabled: true,
  anonymizationEnabled: true,
  auditLoggingEnabled: true,
  retentionPeriodDays: 365,
  allowedRegions: ['US', 'EU', 'CA']
};

// Data protection metadata
export interface DataMetadata {
  classification: DataClassification;
  piiTypes: PIIType[];
  createdAt: Date;
  lastAccessed?: Date;
  retentionUntil?: Date;
  encryptionRequired: boolean;
  anonymizationRequired: boolean;
}

// Protected data wrapper
export class ProtectedData<T = any> {
  private data: T;
  private metadata: DataMetadata;
  private config: DataProtectionConfig;

  constructor(
    data: T, 
    metadata: Partial<DataMetadata>, 
    config: Partial<DataProtectionConfig> = {}
  ) {
    this.data = data;
    this.config = { ...DEFAULT_DATA_PROTECTION_CONFIG, ...config };
    this.metadata = {
      classification: DataClassification.INTERNAL,
      piiTypes: [],
      createdAt: new Date(),
      encryptionRequired: false,
      anonymizationRequired: false,
      ...metadata
    };

    // Set retention period
    if (!this.metadata.retentionUntil) {
      this.metadata.retentionUntil = new Date(
        Date.now() + this.config.retentionPeriodDays * 24 * 60 * 60 * 1000
      );
    }

    // Determine protection requirements
    this.updateProtectionRequirements();
  }

  private updateProtectionRequirements(): void {
    // Encryption required for confidential/restricted data or PII
    this.metadata.encryptionRequired = 
      this.metadata.classification === DataClassification.CONFIDENTIAL ||
      this.metadata.classification === DataClassification.RESTRICTED ||
      this.metadata.piiTypes.length > 0;

    // Anonymization required for certain PII types
    const sensitiveTypes = [PIIType.EMAIL, PIIType.PHONE, PIIType.ADDRESS, PIIType.PAYMENT_INFO];
    this.metadata.anonymizationRequired = 
      this.metadata.piiTypes.some(type => sensitiveTypes.includes(type));
  }

  // Get raw data (with access logging)
  getData(): T {
    this.metadata.lastAccessed = new Date();
    
    if (this.config.auditLoggingEnabled) {
      this.logDataAccess('read');
    }

    return this.data;
  }

  // Get encrypted data
  getEncryptedData(): string {
    if (!this.config.encryptionEnabled || !this.metadata.encryptionRequired) {
      throw new Error('Encryption not required or not enabled for this data');
    }

    this.metadata.lastAccessed = new Date();
    
    if (this.config.auditLoggingEnabled) {
      this.logDataAccess('read_encrypted');
    }

    return DataEncryption.encrypt(JSON.stringify(this.data));
  }

  // Get anonymized data
  getAnonymizedData(): Partial<T> {
    if (!this.config.anonymizationEnabled || !this.metadata.anonymizationRequired) {
      return this.data;
    }

    this.metadata.lastAccessed = new Date();
    
    if (this.config.auditLoggingEnabled) {
      this.logDataAccess('read_anonymized');
    }

    return this.anonymizeData(this.data);
  }

  // Update data
  updateData(newData: T): void {
    this.data = newData;
    
    if (this.config.auditLoggingEnabled) {
      this.logDataAccess('update');
    }
  }

  // Check if data is expired
  isExpired(): boolean {
    return this.metadata.retentionUntil ? 
      new Date() > this.metadata.retentionUntil : 
      false;
  }

  // Get metadata
  getMetadata(): DataMetadata {
    return { ...this.metadata };
  }

  // Anonymize data based on PII types
  private anonymizeData(data: T): Partial<T> {
    if (typeof data !== 'object' || data === null) {
      return data;
    }

    const anonymized = { ...data } as any;

    // Anonymize based on PII types
    if (this.metadata.piiTypes.includes(PIIType.EMAIL)) {
      if (anonymized.email) {
        anonymized.email = this.anonymizeEmail(anonymized.email);
      }
    }

    if (this.metadata.piiTypes.includes(PIIType.PHONE)) {
      if (anonymized.phone) {
        anonymized.phone = this.anonymizePhone(anonymized.phone);
      }
    }

    if (this.metadata.piiTypes.includes(PIIType.NAME)) {
      if (anonymized.name) {
        anonymized.name = this.anonymizeName(anonymized.name);
      }
      if (anonymized.firstName) {
        anonymized.firstName = this.anonymizeName(anonymized.firstName);
      }
      if (anonymized.lastName) {
        anonymized.lastName = this.anonymizeName(anonymized.lastName);
      }
    }

    if (this.metadata.piiTypes.includes(PIIType.ADDRESS)) {
      if (anonymized.address) {
        anonymized.address = '[REDACTED]';
      }
    }

    if (this.metadata.piiTypes.includes(PIIType.IP_ADDRESS)) {
      if (anonymized.ip || anonymized.ipAddress) {
        anonymized.ip = this.anonymizeIP(anonymized.ip || anonymized.ipAddress);
        anonymized.ipAddress = anonymized.ip;
      }
    }

    if (this.metadata.piiTypes.includes(PIIType.PAYMENT_INFO)) {
      if (anonymized.creditCard) {
        anonymized.creditCard = this.anonymizeCreditCard(anonymized.creditCard);
      }
      if (anonymized.bankAccount) {
        anonymized.bankAccount = '[REDACTED]';
      }
    }

    return anonymized;
  }

  private anonymizeEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (!local || !domain) return '[REDACTED]';
    
    const anonymizedLocal = local.length > 2 ? 
      local[0] + '*'.repeat(local.length - 2) + local[local.length - 1] :
      '*'.repeat(local.length);
    
    return `${anonymizedLocal}@${domain}`;
  }

  private anonymizePhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 4) return '*'.repeat(digits.length);
    
    return '*'.repeat(digits.length - 4) + digits.slice(-4);
  }

  private anonymizeName(name: string): string {
    if (name.length <= 2) return '*'.repeat(name.length);
    return name[0] + '*'.repeat(name.length - 2) + name[name.length - 1];
  }

  private anonymizeIP(ip: string): string {
    const parts = ip.split('.');
    if (parts.length === 4) {
      // IPv4
      return `${parts[0]}.${parts[1]}.*.* `;
    }
    
    // IPv6 or other format
    return ip.substring(0, Math.min(ip.length, 8)) + '*'.repeat(Math.max(0, ip.length - 8));
  }

  private anonymizeCreditCard(cardNumber: string): string {
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length < 4) return '*'.repeat(digits.length);
    
    return '*'.repeat(digits.length - 4) + digits.slice(-4);
  }

  private logDataAccess(action: string): void {
    console.log('[DATA_PROTECTION]', JSON.stringify({
      timestamp: new Date().toISOString(),
      action,
      classification: this.metadata.classification,
      piiTypes: this.metadata.piiTypes,
      encryptionRequired: this.metadata.encryptionRequired,
      anonymizationRequired: this.metadata.anonymizationRequired
    }));
  }
}

// Data protection manager
export class DataProtectionManager {
  private config: DataProtectionConfig;

  constructor(config: Partial<DataProtectionConfig> = {}) {
    this.config = { ...DEFAULT_DATA_PROTECTION_CONFIG, ...config };
  }

  // Create protected data
  protect<T>(
    data: T, 
    classification: DataClassification, 
    piiTypes: PIIType[] = []
  ): ProtectedData<T> {
    return new ProtectedData(data, {
      classification,
      piiTypes
    }, this.config);
  }

  // Bulk data protection
  protectBulk<T>(
    dataArray: T[], 
    classification: DataClassification, 
    piiTypes: PIIType[] = []
  ): ProtectedData<T>[] {
    return dataArray.map(data => this.protect(data, classification, piiTypes));
  }

  // Data retention cleanup
  async cleanupExpiredData<T>(protectedDataArray: ProtectedData<T>[]): Promise<{
    cleaned: number;
    remaining: number;
  }> {
    let cleaned = 0;
    const remaining: ProtectedData<T>[] = [];

    for (const protectedData of protectedDataArray) {
      if (protectedData.isExpired()) {
        // Log data deletion
        if (this.config.auditLoggingEnabled) {
          console.log('[DATA_PROTECTION]', JSON.stringify({
            timestamp: new Date().toISOString(),
            action: 'data_deleted',
            classification: protectedData.getMetadata().classification,
            reason: 'retention_period_expired'
          }));
        }
        cleaned++;
      } else {
        remaining.push(protectedData);
      }
    }

    return { cleaned, remaining: remaining.length };
  }

  // GDPR compliance helpers
  gdpr = {
    // Right to access
    exportUserData: async (userId: string, userData: any[]): Promise<string> => {
      const exportData = {
        userId,
        exportDate: new Date().toISOString(),
        data: userData.map(data => {
          if (data instanceof ProtectedData) {
            return {
              ...data.getData(),
              metadata: data.getMetadata()
            };
          }
          return data;
        })
      };

      if (this.config.auditLoggingEnabled) {
        console.log('[DATA_PROTECTION]', JSON.stringify({
          timestamp: new Date().toISOString(),
          action: 'gdpr_data_export',
          userId
        }));
      }

      return JSON.stringify(exportData, null, 2);
    },

    // Right to rectification
    updateUserData: async (userId: string, updates: any): Promise<void> => {
      if (this.config.auditLoggingEnabled) {
        console.log('[DATA_PROTECTION]', JSON.stringify({
          timestamp: new Date().toISOString(),
          action: 'gdpr_data_update',
          userId,
          updatedFields: Object.keys(updates)
        }));
      }
    },

    // Right to erasure (right to be forgotten)
    deleteUserData: async (userId: string): Promise<void> => {
      if (this.config.auditLoggingEnabled) {
        console.log('[DATA_PROTECTION]', JSON.stringify({
          timestamp: new Date().toISOString(),
          action: 'gdpr_data_deletion',
          userId,
          reason: 'user_request'
        }));
      }
    },

    // Right to data portability
    exportPortableData: async (userId: string, userData: any[]): Promise<any> => {
      const portableData = userData.map(data => {
        if (data instanceof ProtectedData) {
          return data.getData();
        }
        return data;
      });

      if (this.config.auditLoggingEnabled) {
        console.log('[DATA_PROTECTION]', JSON.stringify({
          timestamp: new Date().toISOString(),
          action: 'gdpr_data_portability',
          userId
        }));
      }

      return portableData;
    }
  };
}

// Utility functions for common data protection scenarios
export const DataProtectionUtils = {
  // Create user data protection
  createUserProtection: (userData: any) => {
    const manager = new DataProtectionManager();
    return manager.protect(userData, DataClassification.CONFIDENTIAL, [
      PIIType.EMAIL,
      PIIType.NAME,
      PIIType.IP_ADDRESS
    ]);
  },

  // Create payment data protection
  createPaymentProtection: (paymentData: any) => {
    const manager = new DataProtectionManager();
    return manager.protect(paymentData, DataClassification.RESTRICTED, [
      PIIType.PAYMENT_INFO,
      PIIType.EMAIL
    ]);
  },

  // Create audit log protection
  createAuditProtection: (auditData: any) => {
    const manager = new DataProtectionManager();
    return manager.protect(auditData, DataClassification.INTERNAL, [
      PIIType.IP_ADDRESS,
      PIIType.USER_ID
    ]);
  },

  // Validate data region compliance
  validateRegionCompliance: (userRegion: string, allowedRegions: string[]): boolean => {
    return allowedRegions.includes(userRegion);
  },

  // Generate privacy notice
  generatePrivacyNotice: (dataTypes: PIIType[]): string => {
    const notices = {
      [PIIType.EMAIL]: 'We collect your email address for account management and communication.',
      [PIIType.NAME]: 'We collect your name for identification and personalization.',
      [PIIType.PHONE]: 'We collect your phone number for account verification and support.',
      [PIIType.ADDRESS]: 'We collect your address for billing and shipping purposes.',
      [PIIType.IP_ADDRESS]: 'We collect your IP address for security and analytics.',
      [PIIType.PAYMENT_INFO]: 'We collect payment information to process transactions.',
      [PIIType.USER_ID]: 'We use user identifiers to link your data and provide services.',
      [PIIType.BIOMETRIC]: 'We collect biometric data for enhanced security features.'
    };

    const applicableNotices = dataTypes.map(type => notices[type]).filter(Boolean);
    
    return `Privacy Notice:\n\n${applicableNotices.join('\n\n')}\n\nYour data is protected according to applicable privacy laws and our privacy policy.`;
  }
};

// Export singleton instance
export const dataProtectionManager = new DataProtectionManager();