import { describe, it, expect, beforeEach, vi } from 'vitest';
import { 
  SecurityAuditLogger, 
  SecurityEventType, 
  SecurityEventSeverity,
  SecurityAuditHelpers 
} from '@/lib/security-audit';

describe('Security Audit System', () => {
  let auditLogger: SecurityAuditLogger;

  beforeEach(() => {
    auditLogger = new SecurityAuditLogger({
      enableRealTimeAlerts: false, // Disable for testing
      enableRiskScoring: true,
      enableThreatDetection: true,
      retentionDays: 30
    });
  });

  describe('SecurityAuditLogger', () => {
    it('should log security events', async () => {
      const eventId = await auditLogger.logEvent({
        type: SecurityEventType.AUTHENTICATION,
        action: 'login_attempt',
        ip: '192.168.1.1',
        userAgent: 'test-agent',
        details: { success: true }
      });

      expect(eventId).toBeDefined();
      expect(eventId).toMatch(/^sec_\d+_[a-z0-9]+$/);
    });

    it('should calculate risk scores', async () => {
      const eventId = await auditLogger.logEvent({
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        severity: SecurityEventSeverity.HIGH,
        action: 'suspicious_login',
        ip: '192.168.1.1',
        userAgent: 'test-agent',
        details: { reason: 'Multiple failed attempts' }
      });

      const events = auditLogger.getEvents({ limit: 1 });
      expect(events).toHaveLength(1);
      expect(events[0].riskScore).toBeGreaterThan(0);
    });

    it('should filter events by criteria', async () => {
      // Log different types of events
      await auditLogger.logEvent({
        type: SecurityEventType.AUTHENTICATION,
        action: 'login_success',
        ip: '192.168.1.1',
        userAgent: 'test-agent'
      });

      await auditLogger.logEvent({
        type: SecurityEventType.AUTHORIZATION,
        action: 'access_denied',
        ip: '192.168.1.2',
        userAgent: 'test-agent'
      });

      await auditLogger.logEvent({
        type: SecurityEventType.AUTHENTICATION,
        action: 'login_failed',
        userId: 'user123',
        ip: '192.168.1.1',
        userAgent: 'test-agent'
      });

      // Filter by type
      const authEvents = auditLogger.getEvents({ 
        type: SecurityEventType.AUTHENTICATION 
      });
      expect(authEvents).toHaveLength(2);

      // Filter by IP
      const ipEvents = auditLogger.getEvents({ 
        ip: '192.168.1.1' 
      });
      expect(ipEvents).toHaveLength(2);

      // Filter by user
      const userEvents = auditLogger.getEvents({ 
        userId: 'user123' 
      });
      expect(userEvents).toHaveLength(1);
    });

    it('should generate security metrics', async () => {
      // Log various events
      await auditLogger.logEvent({
        type: SecurityEventType.AUTHENTICATION,
        severity: SecurityEventSeverity.LOW,
        action: 'login_success',
        ip: '192.168.1.1',
        userAgent: 'test-agent'
      });

      await auditLogger.logEvent({
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        severity: SecurityEventSeverity.HIGH,
        action: 'suspicious_activity',
        ip: '192.168.1.2',
        userAgent: 'test-agent'
      });

      await auditLogger.logEvent({
        type: SecurityEventType.SECURITY_VIOLATION,
        severity: SecurityEventSeverity.CRITICAL,
        action: 'security_violation',
        ip: '192.168.1.3',
        userAgent: 'test-agent'
      });

      const metrics = auditLogger.getMetrics();

      expect(metrics.totalEvents).toBe(3);
      expect(metrics.eventsByType[SecurityEventType.AUTHENTICATION]).toBe(1);
      expect(metrics.eventsByType[SecurityEventType.SUSPICIOUS_ACTIVITY]).toBe(1);
      expect(metrics.eventsByType[SecurityEventType.SECURITY_VIOLATION]).toBe(1);
      expect(metrics.eventsBySeverity[SecurityEventSeverity.CRITICAL]).toBe(1);
      expect(metrics.topRiskyIPs).toHaveLength(3);
      expect(metrics.averageRiskScore).toBeGreaterThan(0);
    });

    it('should resolve events', async () => {
      const eventId = await auditLogger.logEvent({
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        action: 'test_event',
        ip: '192.168.1.1',
        userAgent: 'test-agent'
      });

      const resolved = auditLogger.resolveEvent(eventId, 'admin123');
      expect(resolved).toBe(true);

      const events = auditLogger.getEvents({ limit: 1 });
      expect(events[0].resolved).toBe(true);
      expect(events[0].resolvedBy).toBe('admin123');
      expect(events[0].resolvedAt).toBeDefined();
    });

    it('should handle time-based filtering', async () => {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

      await auditLogger.logEvent({
        type: SecurityEventType.AUTHENTICATION,
        action: 'old_event',
        ip: '192.168.1.1',
        userAgent: 'test-agent'
      });

      const metrics = auditLogger.getMetrics({
        start: oneHourAgo,
        end: now
      });

      expect(metrics.timeRange.start).toEqual(oneHourAgo);
      expect(metrics.timeRange.end).toEqual(now);
    });
  });

  describe('Risk Scoring', () => {
    it('should assign higher risk scores to critical events', async () => {
      await auditLogger.logEvent({
        type: SecurityEventType.AUTHENTICATION,
        severity: SecurityEventSeverity.LOW,
        action: 'login_success',
        ip: '192.168.1.1',
        userAgent: 'test-agent'
      });

      await auditLogger.logEvent({
        type: SecurityEventType.SECURITY_VIOLATION,
        severity: SecurityEventSeverity.CRITICAL,
        action: 'security_breach',
        ip: '192.168.1.1',
        userAgent: 'test-agent'
      });

      const events = auditLogger.getEvents({ limit: 2 });
      const lowRiskEvent = events.find(e => e.action === 'login_success');
      const highRiskEvent = events.find(e => e.action === 'security_breach');

      expect(highRiskEvent?.riskScore).toBeGreaterThan(lowRiskEvent?.riskScore || 0);
    });

    it('should increase risk for repeated suspicious activity from same IP', async () => {
      const ip = '192.168.1.100';

      // Log multiple suspicious events from same IP
      for (let i = 0; i < 5; i++) {
        await auditLogger.logEvent({
          type: SecurityEventType.SUSPICIOUS_ACTIVITY,
          action: 'failed_login',
          ip,
          userAgent: 'test-agent'
        });
      }

      // Latest event should have higher risk score due to IP history
      const events = auditLogger.getEvents({ ip, limit: 1 });
      expect(events[0].riskScore).toBeGreaterThan(50);
    });
  });

  describe('Threat Detection', () => {
    it('should detect brute force attacks', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      
      const threatDetectionLogger = new SecurityAuditLogger({
        enableRealTimeAlerts: true,
        enableThreatDetection: true
      });

      const ip = '192.168.1.200';

      // Simulate multiple failed login attempts
      for (let i = 0; i < 6; i++) {
        await threatDetectionLogger.logEvent({
          type: SecurityEventType.AUTHENTICATION,
          action: 'login_failed',
          ip,
          userAgent: 'test-agent'
        });
      }

      // Should have logged a brute force alert
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SECURITY_ALERT]'),
        expect.stringContaining('brute_force_attack')
      );

      consoleSpy.mockRestore();
    });

    it('should detect SQL injection attempts', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      
      const threatDetectionLogger = new SecurityAuditLogger({
        enableRealTimeAlerts: true,
        enableThreatDetection: true
      });

      await threatDetectionLogger.logEvent({
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        action: 'malicious_input',
        ip: '192.168.1.1',
        userAgent: 'test-agent',
        details: { sqlInjectionAttempt: true }
      });

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SECURITY_ALERT]'),
        expect.stringContaining('sql_injection_attempt')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('SecurityAuditHelpers', () => {
    it('should log authentication events', async () => {
      const eventId = await SecurityAuditHelpers.logAuthenticationEvent(
        true, 
        'user123', 
        '192.168.1.1', 
        'test-agent'
      );

      expect(eventId).toBeDefined();
      
      const events = auditLogger.getEvents({ limit: 1 });
      expect(events[0].type).toBe(SecurityEventType.AUTHENTICATION);
      expect(events[0].action).toBe('login_success');
      expect(events[0].userId).toBe('user123');
    });

    it('should log authorization events', async () => {
      const eventId = await SecurityAuditHelpers.logAuthorizationEvent(
        false, 
        '/admin/users', 
        'user123', 
        '192.168.1.1'
      );

      expect(eventId).toBeDefined();
      
      const events = auditLogger.getEvents({ limit: 1 });
      expect(events[0].type).toBe(SecurityEventType.AUTHORIZATION);
      expect(events[0].action).toBe('access_denied');
      expect(events[0].resource).toBe('/admin/users');
    });

    it('should log suspicious activity', async () => {
      const eventId = await SecurityAuditHelpers.logSuspiciousActivity(
        'Multiple failed attempts',
        { attemptCount: 5 },
        '192.168.1.1',
        'user123'
      );

      expect(eventId).toBeDefined();
      
      const events = auditLogger.getEvents({ limit: 1 });
      expect(events[0].type).toBe(SecurityEventType.SUSPICIOUS_ACTIVITY);
      expect(events[0].severity).toBe(SecurityEventSeverity.HIGH);
      expect(events[0].details.description).toBe('Multiple failed attempts');
    });

    it('should log security violations', async () => {
      const eventId = await SecurityAuditHelpers.logSecurityViolation(
        'CSRF token validation failed',
        { token: 'invalid' },
        '192.168.1.1',
        'user123'
      );

      expect(eventId).toBeDefined();
      
      const events = auditLogger.getEvents({ limit: 1 });
      expect(events[0].type).toBe(SecurityEventType.SECURITY_VIOLATION);
      expect(events[0].severity).toBe(SecurityEventSeverity.CRITICAL);
      expect(events[0].details.violation).toBe('CSRF token validation failed');
    });
  });

  describe('Event Cleanup', () => {
    it('should clean up old events based on retention policy', async () => {
      const shortRetentionLogger = new SecurityAuditLogger({
        retentionDays: 0 // Immediate cleanup
      });

      await shortRetentionLogger.logEvent({
        type: SecurityEventType.AUTHENTICATION,
        action: 'test_event',
        ip: '192.168.1.1',
        userAgent: 'test-agent'
      });

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      // Log another event to trigger cleanup
      await shortRetentionLogger.logEvent({
        type: SecurityEventType.AUTHENTICATION,
        action: 'another_event',
        ip: '192.168.1.1',
        userAgent: 'test-agent'
      });

      const events = shortRetentionLogger.getEvents({});
      expect(events).toHaveLength(1); // Only the latest event should remain
    });
  });
});