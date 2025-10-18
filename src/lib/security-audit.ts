import { NextRequest } from 'next/server';

// Security event types
export enum SecurityEventType {
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  DATA_ACCESS = 'data_access',
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
  SECURITY_VIOLATION = 'security_violation',
  SYSTEM_EVENT = 'system_event',
  ERROR = 'error'
}

// Security event severity levels
export enum SecurityEventSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

// Security event interface
export interface SecurityEvent {
  id: string;
  timestamp: Date;
  type: SecurityEventType;
  severity: SecurityEventSeverity;
  action: string;
  userId?: string;
  sessionId?: string;
  ip: string;
  userAgent: string;
  resource?: string;
  details: Record<string, any>;
  riskScore: number;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
}

// Security metrics interface
export interface SecurityMetrics {
  totalEvents: number;
  eventsByType: Record<SecurityEventType, number>;
  eventsBySeverity: Record<SecurityEventSeverity, number>;
  topRiskyIPs: Array<{ ip: string; riskScore: number; eventCount: number }>;
  topRiskyUsers: Array<{ userId: string; riskScore: number; eventCount: number }>;
  recentCriticalEvents: SecurityEvent[];
  averageRiskScore: number;
  timeRange: { start: Date; end: Date };
}

// Security audit configuration
export interface SecurityAuditConfig {
  enableRealTimeAlerts: boolean;
  enableRiskScoring: boolean;
  enableThreatDetection: boolean;
  retentionDays: number;
  alertThresholds: {
    riskScore: number;
    eventCount: number;
    timeWindow: number; // minutes
  };
  notificationChannels: {
    email?: string[];
    webhook?: string;
    slack?: string;
  };
}

// Default audit configuration
const DEFAULT_AUDIT_CONFIG: SecurityAuditConfig = {
  enableRealTimeAlerts: true,
  enableRiskScoring: true,
  enableThreatDetection: true,
  retentionDays: 90,
  alertThresholds: {
    riskScore: 80,
    eventCount: 10,
    timeWindow: 15
  },
  notificationChannels: {}
};

// Security audit logger
export class SecurityAuditLogger {
  private config: SecurityAuditConfig;
  private events: SecurityEvent[] = [];
  private riskScores: Map<string, number> = new Map();

  constructor(config: Partial<SecurityAuditConfig> = {}) {
    this.config = { ...DEFAULT_AUDIT_CONFIG, ...config };
  }

  // Log security event
  async logEvent(eventData: Partial<SecurityEvent>): Promise<string> {
    const event: SecurityEvent = {
      id: this.generateEventId(),
      timestamp: new Date(),
      type: eventData.type || SecurityEventType.SYSTEM_EVENT,
      severity: eventData.severity || SecurityEventSeverity.LOW,
      action: eventData.action || 'unknown',
      userId: eventData.userId,
      sessionId: eventData.sessionId,
      ip: eventData.ip || 'unknown',
      userAgent: eventData.userAgent || 'unknown',
      resource: eventData.resource,
      details: eventData.details || {},
      riskScore: 0,
      resolved: false,
      ...eventData
    };

    // Calculate risk score
    if (this.config.enableRiskScoring) {
      event.riskScore = this.calculateRiskScore(event);
    }

    // Store event
    this.events.push(event);
    
    // Update risk scores
    this.updateRiskScores(event);

    // Check for real-time alerts
    if (this.config.enableRealTimeAlerts) {
      await this.checkAlertThresholds(event);
    }

    // Threat detection
    if (this.config.enableThreatDetection) {
      await this.detectThreats(event);
    }

    // Log to console (in production, this would go to a logging service)
    console.log('[SECURITY_AUDIT]', JSON.stringify({
      id: event.id,
      timestamp: event.timestamp.toISOString(),
      type: event.type,
      severity: event.severity,
      action: event.action,
      userId: event.userId,
      ip: event.ip,
      riskScore: event.riskScore,
      details: event.details
    }));

    // Cleanup old events
    this.cleanupOldEvents();

    return event.id;
  }

  // Calculate risk score for an event
  private calculateRiskScore(event: SecurityEvent): number {
    let score = 0;

    // Base score by event type
    const typeScores = {
      [SecurityEventType.AUTHENTICATION]: 20,
      [SecurityEventType.AUTHORIZATION]: 30,
      [SecurityEventType.DATA_ACCESS]: 15,
      [SecurityEventType.SUSPICIOUS_ACTIVITY]: 60,
      [SecurityEventType.SECURITY_VIOLATION]: 80,
      [SecurityEventType.SYSTEM_EVENT]: 10,
      [SecurityEventType.ERROR]: 25
    };

    score += typeScores[event.type] || 10;

    // Severity multiplier
    const severityMultipliers = {
      [SecurityEventSeverity.LOW]: 1,
      [SecurityEventSeverity.MEDIUM]: 1.5,
      [SecurityEventSeverity.HIGH]: 2,
      [SecurityEventSeverity.CRITICAL]: 3
    };

    score *= severityMultipliers[event.severity];

    // IP-based risk factors
    if (event.ip !== 'unknown') {
      const ipRisk = this.getIPRiskFactor(event.ip);
      score += ipRisk;
    }

    // User-based risk factors
    if (event.userId) {
      const userRisk = this.getUserRiskFactor(event.userId);
      score += userRisk;
    }

    // Time-based risk factors
    const timeRisk = this.getTimeBasedRiskFactor(event.timestamp);
    score += timeRisk;

    // Action-specific risk factors
    const actionRisk = this.getActionRiskFactor(event.action);
    score += actionRisk;

    return Math.min(Math.max(score, 0), 100); // Clamp between 0-100
  }

  private getIPRiskFactor(ip: string): number {
    // Check if IP has had recent suspicious activity
    const recentEvents = this.events.filter(e => 
      e.ip === ip && 
      Date.now() - e.timestamp.getTime() < 60 * 60 * 1000 // Last hour
    );

    let risk = 0;
    
    // Multiple failed attempts
    const failedAttempts = recentEvents.filter(e => 
      e.action.includes('failed') || e.action.includes('error')
    ).length;
    
    if (failedAttempts > 5) risk += 30;
    else if (failedAttempts > 3) risk += 20;
    else if (failedAttempts > 1) risk += 10;

    // High frequency requests
    if (recentEvents.length > 50) risk += 25;
    else if (recentEvents.length > 20) risk += 15;

    // Known malicious patterns
    if (this.isKnownMaliciousIP(ip)) risk += 50;

    return risk;
  }

  private getUserRiskFactor(userId: string): number {
    const recentEvents = this.events.filter(e => 
      e.userId === userId && 
      Date.now() - e.timestamp.getTime() < 24 * 60 * 60 * 1000 // Last 24 hours
    );

    let risk = 0;

    // Multiple security violations
    const violations = recentEvents.filter(e => 
      e.type === SecurityEventType.SECURITY_VIOLATION ||
      e.type === SecurityEventType.SUSPICIOUS_ACTIVITY
    ).length;

    if (violations > 3) risk += 40;
    else if (violations > 1) risk += 20;

    // Unusual activity patterns
    const uniqueIPs = new Set(recentEvents.map(e => e.ip)).size;
    if (uniqueIPs > 5) risk += 15;

    return risk;
  }

  private getTimeBasedRiskFactor(timestamp: Date): number {
    const hour = timestamp.getHours();
    
    // Higher risk during off-hours (11 PM - 6 AM)
    if (hour >= 23 || hour <= 6) {
      return 10;
    }
    
    return 0;
  }

  private getActionRiskFactor(action: string): number {
    const highRiskActions = [
      'password_reset',
      'admin_access',
      'data_export',
      'payment_processing',
      'user_deletion',
      'privilege_escalation'
    ];

    const mediumRiskActions = [
      'login_attempt',
      'profile_update',
      'bid_submission',
      'file_upload'
    ];

    if (highRiskActions.some(a => action.includes(a))) return 20;
    if (mediumRiskActions.some(a => action.includes(a))) return 10;
    
    return 0;
  }

  private isKnownMaliciousIP(ip: string): boolean {
    // In a real implementation, this would check against threat intelligence feeds
    const knownMaliciousIPs = [
      // Add known malicious IPs here
    ];
    
    return knownMaliciousIPs.includes(ip);
  }

  private updateRiskScores(event: SecurityEvent): void {
    // Update IP risk score
    const currentIPRisk = this.riskScores.get(`ip:${event.ip}`) || 0;
    this.riskScores.set(`ip:${event.ip}`, currentIPRisk + event.riskScore * 0.1);

    // Update user risk score
    if (event.userId) {
      const currentUserRisk = this.riskScores.get(`user:${event.userId}`) || 0;
      this.riskScores.set(`user:${event.userId}`, currentUserRisk + event.riskScore * 0.1);
    }
  }

  private async checkAlertThresholds(event: SecurityEvent): Promise<void> {
    const { riskScore, eventCount, timeWindow } = this.config.alertThresholds;

    // High risk score alert
    if (event.riskScore >= riskScore) {
      await this.sendAlert({
        type: 'high_risk_event',
        event,
        message: `High risk security event detected (score: ${event.riskScore})`
      });
    }

    // High frequency alert
    const recentEvents = this.events.filter(e => 
      e.ip === event.ip &&
      Date.now() - e.timestamp.getTime() < timeWindow * 60 * 1000
    );

    if (recentEvents.length >= eventCount) {
      await this.sendAlert({
        type: 'high_frequency_events',
        event,
        message: `High frequency of events from IP ${event.ip} (${recentEvents.length} events in ${timeWindow} minutes)`
      });
    }
  }

  private async detectThreats(event: SecurityEvent): Promise<void> {
    // Brute force detection
    if (event.action.includes('login') && event.action.includes('failed')) {
      const failedLogins = this.events.filter(e => 
        e.ip === event.ip &&
        e.action.includes('login') &&
        e.action.includes('failed') &&
        Date.now() - e.timestamp.getTime() < 15 * 60 * 1000 // Last 15 minutes
      );

      if (failedLogins.length >= 5) {
        await this.sendAlert({
          type: 'brute_force_attack',
          event,
          message: `Potential brute force attack detected from IP ${event.ip}`
        });
      }
    }

    // SQL injection detection
    if (event.details.sqlInjectionAttempt) {
      await this.sendAlert({
        type: 'sql_injection_attempt',
        event,
        message: `SQL injection attempt detected from IP ${event.ip}`
      });
    }

    // XSS detection
    if (event.details.xssAttempt) {
      await this.sendAlert({
        type: 'xss_attempt',
        event,
        message: `XSS attempt detected from IP ${event.ip}`
      });
    }

    // Privilege escalation detection
    if (event.action.includes('privilege') || event.action.includes('admin')) {
      await this.sendAlert({
        type: 'privilege_escalation_attempt',
        event,
        message: `Potential privilege escalation attempt by user ${event.userId || 'unknown'}`
      });
    }
  }

  private async sendAlert(alert: {
    type: string;
    event: SecurityEvent;
    message: string;
  }): Promise<void> {
    console.log('[SECURITY_ALERT]', JSON.stringify({
      timestamp: new Date().toISOString(),
      type: alert.type,
      message: alert.message,
      eventId: alert.event.id,
      severity: alert.event.severity,
      riskScore: alert.event.riskScore
    }));

    // In production, send to configured notification channels
    // Email, Slack, webhook, etc.
  }

  private cleanupOldEvents(): void {
    const cutoffDate = new Date(Date.now() - this.config.retentionDays * 24 * 60 * 60 * 1000);
    this.events = this.events.filter(event => event.timestamp > cutoffDate);
  }

  private generateEventId(): string {
    return `sec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get security metrics
  getMetrics(timeRange?: { start: Date; end: Date }): SecurityMetrics {
    const start = timeRange?.start || new Date(Date.now() - 24 * 60 * 60 * 1000);
    const end = timeRange?.end || new Date();

    const filteredEvents = this.events.filter(e => 
      e.timestamp >= start && e.timestamp <= end
    );

    const eventsByType = Object.values(SecurityEventType).reduce((acc, type) => {
      acc[type] = filteredEvents.filter(e => e.type === type).length;
      return acc;
    }, {} as Record<SecurityEventType, number>);

    const eventsBySeverity = Object.values(SecurityEventSeverity).reduce((acc, severity) => {
      acc[severity] = filteredEvents.filter(e => e.severity === severity).length;
      return acc;
    }, {} as Record<SecurityEventSeverity, number>);

    // Top risky IPs
    const ipRiskMap = new Map<string, { riskScore: number; eventCount: number }>();
    filteredEvents.forEach(event => {
      const current = ipRiskMap.get(event.ip) || { riskScore: 0, eventCount: 0 };
      ipRiskMap.set(event.ip, {
        riskScore: Math.max(current.riskScore, event.riskScore),
        eventCount: current.eventCount + 1
      });
    });

    const topRiskyIPs = Array.from(ipRiskMap.entries())
      .map(([ip, data]) => ({ ip, ...data }))
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 10);

    // Top risky users
    const userRiskMap = new Map<string, { riskScore: number; eventCount: number }>();
    filteredEvents.filter(e => e.userId).forEach(event => {
      const current = userRiskMap.get(event.userId!) || { riskScore: 0, eventCount: 0 };
      userRiskMap.set(event.userId!, {
        riskScore: Math.max(current.riskScore, event.riskScore),
        eventCount: current.eventCount + 1
      });
    });

    const topRiskyUsers = Array.from(userRiskMap.entries())
      .map(([userId, data]) => ({ userId, ...data }))
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 10);

    const recentCriticalEvents = filteredEvents
      .filter(e => e.severity === SecurityEventSeverity.CRITICAL)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 10);

    const averageRiskScore = filteredEvents.length > 0 ?
      filteredEvents.reduce((sum, e) => sum + e.riskScore, 0) / filteredEvents.length :
      0;

    return {
      totalEvents: filteredEvents.length,
      eventsByType,
      eventsBySeverity,
      topRiskyIPs,
      topRiskyUsers,
      recentCriticalEvents,
      averageRiskScore,
      timeRange: { start, end }
    };
  }

  // Get events by criteria
  getEvents(criteria: {
    type?: SecurityEventType;
    severity?: SecurityEventSeverity;
    userId?: string;
    ip?: string;
    timeRange?: { start: Date; end: Date };
    limit?: number;
  }): SecurityEvent[] {
    let events = [...this.events];

    if (criteria.type) {
      events = events.filter(e => e.type === criteria.type);
    }

    if (criteria.severity) {
      events = events.filter(e => e.severity === criteria.severity);
    }

    if (criteria.userId) {
      events = events.filter(e => e.userId === criteria.userId);
    }

    if (criteria.ip) {
      events = events.filter(e => e.ip === criteria.ip);
    }

    if (criteria.timeRange) {
      events = events.filter(e => 
        e.timestamp >= criteria.timeRange!.start && 
        e.timestamp <= criteria.timeRange!.end
      );
    }

    // Sort by timestamp (newest first)
    events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    if (criteria.limit) {
      events = events.slice(0, criteria.limit);
    }

    return events;
  }

  // Mark event as resolved
  resolveEvent(eventId: string, resolvedBy: string): boolean {
    const event = this.events.find(e => e.id === eventId);
    if (event) {
      event.resolved = true;
      event.resolvedAt = new Date();
      event.resolvedBy = resolvedBy;
      return true;
    }
    return false;
  }
}

// Singleton instance
export const securityAuditLogger = new SecurityAuditLogger();

// Helper functions for common security events
export const SecurityAuditHelpers = {
  logAuthenticationEvent: (success: boolean, userId?: string, ip?: string, userAgent?: string) => {
    return securityAuditLogger.logEvent({
      type: SecurityEventType.AUTHENTICATION,
      severity: success ? SecurityEventSeverity.LOW : SecurityEventSeverity.MEDIUM,
      action: success ? 'login_success' : 'login_failed',
      userId,
      ip,
      userAgent,
      details: { success }
    });
  },

  logAuthorizationEvent: (success: boolean, resource: string, userId?: string, ip?: string) => {
    return securityAuditLogger.logEvent({
      type: SecurityEventType.AUTHORIZATION,
      severity: success ? SecurityEventSeverity.LOW : SecurityEventSeverity.HIGH,
      action: success ? 'access_granted' : 'access_denied',
      userId,
      ip,
      resource,
      details: { success, resource }
    });
  },

  logDataAccessEvent: (action: string, resource: string, userId?: string, ip?: string) => {
    return securityAuditLogger.logEvent({
      type: SecurityEventType.DATA_ACCESS,
      severity: SecurityEventSeverity.LOW,
      action,
      userId,
      ip,
      resource,
      details: { resource }
    });
  },

  logSuspiciousActivity: (description: string, details: any, ip?: string, userId?: string) => {
    return securityAuditLogger.logEvent({
      type: SecurityEventType.SUSPICIOUS_ACTIVITY,
      severity: SecurityEventSeverity.HIGH,
      action: 'suspicious_activity_detected',
      userId,
      ip,
      details: { description, ...details }
    });
  },

  logSecurityViolation: (violation: string, details: any, ip?: string, userId?: string) => {
    return securityAuditLogger.logEvent({
      type: SecurityEventType.SECURITY_VIOLATION,
      severity: SecurityEventSeverity.CRITICAL,
      action: 'security_violation',
      userId,
      ip,
      details: { violation, ...details }
    });
  }
};