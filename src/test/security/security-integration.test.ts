import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { SecurityMiddleware } from '@/lib/security-middleware';
import { securityAuditLogger } from '@/lib/security-audit';
import { DataProtectionManager, DataClassification, PIIType } from '@/lib/data-protection';

// Mock NextRequest
function createMockRequest(options: {
  method?: string;
  url?: string;
  ip?: string;
  userAgent?: string;
  headers?: Record<string, string>;
  body?: any;
} = {}): NextRequest {
  const {
    method = 'GET',
    url = 'http://localhost:3000/api/test',
    ip = '127.0.0.1',
    userAgent = 'test-agent',
    headers = {},
    body
  } = options;

  const request = {
    method,
    url,
    ip,
    headers: new Map(Object.entries({
      'user-agent': userAgent,
      'x-forwarded-for': ip,
      ...headers
    })),
    cookies: new Map(),
    clone: () => request,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(JSON.stringify(body))
  } as any;

  request.headers.get = (key: string) => request.headers.get(key);
  request.cookies.get = (key: string) => ({ value: request.cookies.get(key) });

  return request as NextRequest;
}

describe('Security Integration Tests', () => {
  describe('SecurityMiddleware Integration', () => {
    let securityMiddleware: SecurityMiddleware;

    beforeEach(() => {
      securityMiddleware = new SecurityMiddleware({
        enableCSRF: true,
        enableRateLimit: true,
        enableSecurityHeaders: true,
        enableInputValidation: true,
        enableAuditLogging: true,
        enableSuspiciousActivityDetection: true
      });
    });

    it('should process safe requests successfully', async () => {
      const request = createMockRequest({
        method: 'GET',
        url: 'http://localhost:3000/api/apps'
      });

      const result = await securityMiddleware.process(request);
      
      expect(result).toBeDefined();
      if (result) {
        expect(result.status).toBe(200);
      }
    });

    it('should block requests with suspicious patterns', async () => {
      const request = createMockRequest({
        method: 'GET',
        url: "http://localhost:3000/api/apps?search='; DROP TABLE users; --",
        userAgent: 'sqlmap/1.0'
      });

      const result = await securityMiddleware.process(request);
      
      expect(result).toBeDefined();
      if (result) {
        expect(result.status).toBe(403);
      }
    });

    it('should add security headers to responses', async () => {
      const request = createMockRequest();

      const result = await securityMiddleware.process(request);
      
      expect(result).toBeDefined();
      if (result) {
        expect(result.headers.get('X-XSS-Protection')).toBeDefined();
        expect(result.headers.get('X-Content-Type-Options')).toBe('nosniff');
        expect(result.headers.get('X-Frame-Options')).toBe('DENY');
      }
    });

    it('should validate CSRF tokens for state-changing operations', async () => {
      const request = createMockRequest({
        method: 'POST',
        url: 'http://localhost:3000/api/apps',
        headers: {
          'content-type': 'application/json'
        },
        body: { title: 'Test App' }
      });

      // Set CSRF token in cookies
      request.cookies.set('csrf-token', 'valid-token');

      const result = await securityMiddleware.process(request);
      
      // Should fail due to missing CSRF token in headers
      expect(result).toBeDefined();
      if (result) {
        expect(result.status).toBe(403);
      }
    });

    it('should detect and log suspicious activity', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      const request = createMockRequest({
        method: 'GET',
        url: 'http://localhost:3000/api/admin/users',
        userAgent: 'bot/crawler'
      });

      await securityMiddleware.process(request);

      // Should log suspicious activity
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SECURITY_AUDIT]'),
        expect.stringContaining('suspicious_activity_detected')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('Data Protection Integration', () => {
    let dataProtectionManager: DataProtectionManager;

    beforeEach(() => {
      dataProtectionManager = new DataProtectionManager({
        encryptionEnabled: true,
        anonymizationEnabled: true,
        auditLoggingEnabled: true,
        retentionPeriodDays: 30
      });
    });

    it('should protect user data with appropriate classification', () => {
      const userData = {
        id: 'user123',
        email: 'user@example.com',
        name: 'John Doe',
        phone: '+1234567890',
        address: '123 Main St, City, State'
      };

      const protectedData = dataProtectionManager.protect(
        userData,
        DataClassification.CONFIDENTIAL,
        [PIIType.EMAIL, PIIType.NAME, PIIType.PHONE, PIIType.ADDRESS]
      );

      const metadata = protectedData.getMetadata();
      expect(metadata.classification).toBe(DataClassification.CONFIDENTIAL);
      expect(metadata.piiTypes).toContain(PIIType.EMAIL);
      expect(metadata.encryptionRequired).toBe(true);
      expect(metadata.anonymizationRequired).toBe(true);
    });

    it('should anonymize sensitive data correctly', () => {
      const userData = {
        email: 'john.doe@example.com',
        name: 'John Doe',
        phone: '+1234567890',
        ip: '192.168.1.100'
      };

      const protectedData = dataProtectionManager.protect(
        userData,
        DataClassification.CONFIDENTIAL,
        [PIIType.EMAIL, PIIType.NAME, PIIType.PHONE, PIIType.IP_ADDRESS]
      );

      const anonymizedData = protectedData.getAnonymizedData();

      expect(anonymizedData.email).toMatch(/^j\*+e@example\.com$/);
      expect(anonymizedData.name).toMatch(/^J\*+e$/);
      expect(anonymizedData.phone).toMatch(/^\*+7890$/);
      expect(anonymizedData.ip).toMatch(/^192\.168\.\*\.\*$/);
    });

    it('should handle GDPR compliance operations', async () => {
      const userData = [
        { id: 'user123', email: 'user@example.com', name: 'John Doe' },
        { id: 'user124', email: 'jane@example.com', name: 'Jane Smith' }
      ];

      // Test data export
      const exportData = await dataProtectionManager.gdpr.exportUserData('user123', userData);
      expect(exportData).toContain('user123');
      expect(exportData).toContain('exportDate');

      // Test portable data export
      const portableData = await dataProtectionManager.gdpr.exportPortableData('user123', userData);
      expect(Array.isArray(portableData)).toBe(true);
      expect(portableData.length).toBe(2);
    });

    it('should clean up expired data', async () => {
      const testData = [
        { value: 'data1' },
        { value: 'data2' },
        { value: 'data3' }
      ];

      // Create protected data with very short retention (0 days = immediate expiry)
      const protectedDataArray = testData.map(data => 
        new (dataProtectionManager as any).constructor.ProtectedData(
          data,
          { retentionUntil: new Date(Date.now() - 1000) }, // Already expired
          { retentionPeriodDays: 0 }
        )
      );

      const cleanupResult = await dataProtectionManager.cleanupExpiredData(protectedDataArray);
      
      expect(cleanupResult.cleaned).toBe(3);
      expect(cleanupResult.remaining).toBe(0);
    });
  });

  describe('Security Audit Integration', () => {
    beforeEach(() => {
      // Clear any existing events
      securityAuditLogger['events'] = [];
    });

    it('should correlate related security events', async () => {
      const ip = '192.168.1.100';
      const userId = 'user123';

      // Simulate a sequence of related events
      await securityAuditLogger.logEvent({
        type: 'authentication',
        action: 'login_failed',
        userId,
        ip,
        userAgent: 'test-agent'
      });

      await securityAuditLogger.logEvent({
        type: 'authentication',
        action: 'login_failed',
        userId,
        ip,
        userAgent: 'test-agent'
      });

      await securityAuditLogger.logEvent({
        type: 'suspicious_activity',
        action: 'multiple_failed_attempts',
        userId,
        ip,
        userAgent: 'test-agent'
      });

      const events = securityAuditLogger.getEvents({ ip });
      expect(events).toHaveLength(3);

      const metrics = securityAuditLogger.getMetrics();
      expect(metrics.topRiskyIPs).toHaveLength(1);
      expect(metrics.topRiskyIPs[0].ip).toBe(ip);
    });

    it('should generate accurate security metrics', async () => {
      // Log various types of events
      const eventTypes = [
        { type: 'authentication', severity: 'low' },
        { type: 'authorization', severity: 'medium' },
        { type: 'suspicious_activity', severity: 'high' },
        { type: 'security_violation', severity: 'critical' }
      ];

      for (const eventType of eventTypes) {
        await securityAuditLogger.logEvent({
          type: eventType.type as any,
          severity: eventType.severity as any,
          action: 'test_action',
          ip: '192.168.1.1',
          userAgent: 'test-agent'
        });
      }

      const metrics = securityAuditLogger.getMetrics();

      expect(metrics.totalEvents).toBe(4);
      expect(metrics.eventsByType.authentication).toBe(1);
      expect(metrics.eventsByType.authorization).toBe(1);
      expect(metrics.eventsByType.suspicious_activity).toBe(1);
      expect(metrics.eventsByType.security_violation).toBe(1);
      expect(metrics.eventsBySeverity.critical).toBe(1);
    });

    it('should detect threat patterns', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      const threatDetectionLogger = new (securityAuditLogger.constructor as any)({
        enableRealTimeAlerts: true,
        enableThreatDetection: true
      });

      const ip = '192.168.1.200';

      // Simulate brute force attack
      for (let i = 0; i < 6; i++) {
        await threatDetectionLogger.logEvent({
          type: 'authentication',
          action: 'login_failed',
          ip,
          userAgent: 'test-agent'
        });
      }

      // Should detect brute force pattern
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SECURITY_ALERT]'),
        expect.stringContaining('brute_force_attack')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('End-to-End Security Flow', () => {
    it('should handle complete security incident lifecycle', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      // 1. Suspicious request detected
      const request = createMockRequest({
        method: 'POST',
        url: 'http://localhost:3000/api/users',
        body: { username: "admin'; DROP TABLE users; --" }
      });

      const securityMiddleware = new SecurityMiddleware({
        enableInputValidation: true,
        enableAuditLogging: true,
        enableSuspiciousActivityDetection: true
      });

      // 2. Security middleware processes request
      const result = await securityMiddleware.process(request);

      // 3. Should block malicious request
      expect(result).toBeDefined();
      if (result) {
        expect(result.status).toBe(400); // Bad request due to malicious input
      }

      // 4. Should log security event
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SECURITY_AUDIT]'),
        expect.stringContaining('malicious_input_detected')
      );

      // 5. Check audit logs
      const events = securityAuditLogger.getEvents({ 
        type: 'suspicious_activity',
        limit: 10 
      });

      expect(events.length).toBeGreaterThan(0);

      consoleSpy.mockRestore();
    });

    it('should protect data throughout request lifecycle', async () => {
      // 1. Create user data
      const userData = {
        id: 'user123',
        email: 'sensitive@example.com',
        creditCard: '4111111111111111'
      };

      // 2. Protect sensitive data
      const dataProtectionManager = new DataProtectionManager();
      const protectedData = dataProtectionManager.protect(
        userData,
        DataClassification.RESTRICTED,
        [PIIType.EMAIL, PIIType.PAYMENT_INFO]
      );

      // 3. Verify protection is applied
      const metadata = protectedData.getMetadata();
      expect(metadata.encryptionRequired).toBe(true);
      expect(metadata.anonymizationRequired).toBe(true);

      // 4. Get anonymized version for logging
      const anonymizedData = protectedData.getAnonymizedData();
      expect(anonymizedData.email).not.toBe(userData.email);
      expect(anonymizedData.creditCard).toMatch(/^\*+1111$/);

      // 5. Log data access
      await securityAuditLogger.logEvent({
        type: 'data_access',
        action: 'sensitive_data_accessed',
        userId: 'user123',
        ip: '192.168.1.1',
        userAgent: 'test-agent',
        details: {
          dataClassification: metadata.classification,
          piiTypes: metadata.piiTypes
        }
      });

      // 6. Verify audit log
      const events = securityAuditLogger.getEvents({ 
        type: 'data_access',
        userId: 'user123' 
      });

      expect(events).toHaveLength(1);
      expect(events[0].details.dataClassification).toBe(DataClassification.RESTRICTED);
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle high volume of security events efficiently', async () => {
      const startTime = Date.now();
      const eventCount = 1000;

      // Log many events quickly
      const promises = Array.from({ length: eventCount }, (_, i) => 
        securityAuditLogger.logEvent({
          type: 'authentication',
          action: 'login_attempt',
          userId: `user${i}`,
          ip: `192.168.1.${i % 255}`,
          userAgent: 'test-agent'
        })
      );

      await Promise.all(promises);

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should complete within reasonable time (adjust threshold as needed)
      expect(duration).toBeLessThan(5000); // 5 seconds

      // Verify all events were logged
      const events = securityAuditLogger.getEvents({ limit: eventCount + 100 });
      expect(events.length).toBeGreaterThanOrEqual(eventCount);
    });

    it('should maintain performance with large datasets', async () => {
      // Create large dataset
      const largeDataset = Array.from({ length: 10000 }, (_, i) => ({
        id: `item${i}`,
        data: `sensitive_data_${i}`,
        email: `user${i}@example.com`
      }));

      const dataProtectionManager = new DataProtectionManager();
      
      const startTime = Date.now();

      // Protect all data
      const protectedDataArray = dataProtectionManager.protectBulk(
        largeDataset,
        DataClassification.CONFIDENTIAL,
        [PIIType.EMAIL]
      );

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should complete within reasonable time
      expect(duration).toBeLessThan(10000); // 10 seconds
      expect(protectedDataArray).toHaveLength(largeDataset.length);

      // Test anonymization performance
      const anonymizeStartTime = Date.now();
      
      const anonymizedData = protectedDataArray.slice(0, 100).map(pd => 
        pd.getAnonymizedData()
      );

      const anonymizeEndTime = Date.now();
      const anonymizeDuration = anonymizeEndTime - anonymizeStartTime;

      expect(anonymizeDuration).toBeLessThan(1000); // 1 second for 100 items
      expect(anonymizedData).toHaveLength(100);
    });
  });
});