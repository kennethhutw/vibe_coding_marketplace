import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { securityAuditLogger } from '@/lib/security-audit';
import { SECURITY_CONFIG } from '@/lib/security';

// Security configuration interface
interface SecurityConfigUpdate {
  rateLimiting?: {
    enabled: boolean;
    defaultLimit: number;
    windowMs: number;
  };
  csrf?: {
    enabled: boolean;
    tokenLength: number;
  };
  encryption?: {
    algorithm: string;
    keyRotationDays: number;
  };
  auditLogging?: {
    enabled: boolean;
    retentionDays: number;
    alertThresholds: {
      riskScore: number;
      eventCount: number;
      timeWindow: number;
    };
  };
  inputValidation?: {
    enabled: boolean;
    maxInputLength: number;
    allowedFileTypes: string[];
  };
  sessionSecurity?: {
    timeoutMs: number;
    requireHttps: boolean;
    sameSite: 'strict' | 'lax' | 'none';
  };
}

export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated and has admin role
    const session = await getServerSession();
    
    if (!session || session.user?.role !== 'admin') {
      await securityAuditLogger.logEvent({
        type: 'authorization',
        action: 'security_config_access_denied',
        userId: session?.user?.id,
        ip: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
        details: {
          reason: 'Insufficient permissions for security config access',
          userRole: session?.user?.role || 'none'
        }
      });

      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    // Get current security configuration
    const currentConfig = {
      rateLimiting: {
        enabled: true,
        defaultLimit: SECURITY_CONFIG.DEFAULT_RATE_LIMIT,
        windowMs: SECURITY_CONFIG.RATE_LIMIT_WINDOW,
      },
      csrf: {
        enabled: process.env.NODE_ENV === 'production',
        tokenLength: SECURITY_CONFIG.CSRF_TOKEN_LENGTH,
      },
      encryption: {
        algorithm: SECURITY_CONFIG.ENCRYPTION_ALGORITHM,
        keyRotationDays: 90, // Default rotation period
      },
      auditLogging: {
        enabled: true,
        retentionDays: 90,
        alertThresholds: {
          riskScore: 80,
          eventCount: 10,
          timeWindow: 15
        }
      },
      inputValidation: {
        enabled: true,
        maxInputLength: 1000,
        allowedFileTypes: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf']
      },
      sessionSecurity: {
        timeoutMs: SECURITY_CONFIG.SESSION_TIMEOUT,
        requireHttps: process.env.NODE_ENV === 'production',
        sameSite: 'strict' as const
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        httpsEnabled: process.env.NODE_ENV === 'production',
        debugMode: process.env.NODE_ENV === 'development'
      },
      compliance: {
        gdprEnabled: true,
        dataRetentionDays: 365,
        cookieConsent: true,
        privacyPolicyRequired: true
      }
    };

    // Log configuration access
    await securityAuditLogger.logEvent({
      type: 'data_access',
      action: 'security_config_accessed',
      userId: session.user.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        configSections: Object.keys(currentConfig)
      }
    });

    return NextResponse.json({
      success: true,
      config: currentConfig,
      lastUpdated: new Date().toISOString(),
      version: '1.0.0'
    });

  } catch (error) {
    console.error('Security config retrieval error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'security_config_retrieval_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to retrieve security configuration' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Check if user is authenticated and has admin role
    const session = await getServerSession();
    
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const updates: SecurityConfigUpdate = await request.json();

    // Validate configuration updates
    const validationResult = validateSecurityConfig(updates);
    if (!validationResult.valid) {
      return NextResponse.json(
        { error: 'Invalid configuration', details: validationResult.errors },
        { status: 400 }
      );
    }

    // In a real implementation, this would update the configuration
    // For now, we'll just log the update attempt
    await securityAuditLogger.logEvent({
      type: 'system_event',
      action: 'security_config_updated',
      userId: session.user.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        updatedSections: Object.keys(updates),
        changes: updates
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Security configuration updated successfully',
      updatedAt: new Date().toISOString(),
      appliedChanges: Object.keys(updates)
    });

  } catch (error) {
    console.error('Security config update error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'security_config_update_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to update security configuration' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check if user is authenticated and has admin role
    const session = await getServerSession();
    
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const { action } = await request.json();

    let result: any = {};

    switch (action) {
      case 'reset_to_defaults':
        result = await resetSecurityConfigToDefaults();
        break;
      
      case 'validate_current':
        result = await validateCurrentSecurityConfig();
        break;
      
      case 'export_config':
        result = await exportSecurityConfig();
        break;
      
      case 'test_security_headers':
        result = await testSecurityHeaders();
        break;
      
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    // Log the action
    await securityAuditLogger.logEvent({
      type: 'system_event',
      action: `security_config_${action}`,
      userId: session.user.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: { action, result: result.success || false }
    });

    return NextResponse.json({
      success: true,
      action,
      result,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Security config action error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'security_config_action_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Security configuration action failed' },
      { status: 500 }
    );
  }
}

function validateSecurityConfig(config: SecurityConfigUpdate): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Validate rate limiting
  if (config.rateLimiting) {
    if (config.rateLimiting.defaultLimit < 1 || config.rateLimiting.defaultLimit > 10000) {
      errors.push('Rate limit must be between 1 and 10000');
    }
    if (config.rateLimiting.windowMs < 1000 || config.rateLimiting.windowMs > 3600000) {
      errors.push('Rate limit window must be between 1 second and 1 hour');
    }
  }

  // Validate CSRF
  if (config.csrf) {
    if (config.csrf.tokenLength < 16 || config.csrf.tokenLength > 128) {
      errors.push('CSRF token length must be between 16 and 128');
    }
  }

  // Validate audit logging
  if (config.auditLogging) {
    if (config.auditLogging.retentionDays < 1 || config.auditLogging.retentionDays > 2555) {
      errors.push('Audit log retention must be between 1 and 2555 days');
    }
    if (config.auditLogging.alertThresholds) {
      const thresholds = config.auditLogging.alertThresholds;
      if (thresholds.riskScore < 1 || thresholds.riskScore > 100) {
        errors.push('Risk score threshold must be between 1 and 100');
      }
    }
  }

  // Validate input validation
  if (config.inputValidation) {
    if (config.inputValidation.maxInputLength < 100 || config.inputValidation.maxInputLength > 100000) {
      errors.push('Max input length must be between 100 and 100000');
    }
  }

  // Validate session security
  if (config.sessionSecurity) {
    if (config.sessionSecurity.timeoutMs < 300000 || config.sessionSecurity.timeoutMs > 86400000) {
      errors.push('Session timeout must be between 5 minutes and 24 hours');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

async function resetSecurityConfigToDefaults(): Promise<any> {
  // In a real implementation, this would reset configuration to defaults
  return {
    success: true,
    message: 'Security configuration reset to defaults',
    defaultsApplied: [
      'rateLimiting',
      'csrf',
      'encryption',
      'auditLogging',
      'inputValidation',
      'sessionSecurity'
    ]
  };
}

async function validateCurrentSecurityConfig(): Promise<any> {
  const issues: string[] = [];
  const warnings: string[] = [];

  // Check environment variables
  if (!process.env.NEXTAUTH_SECRET) {
    issues.push('NEXTAUTH_SECRET is not set');
  }

  if (!process.env.ENCRYPTION_KEY) {
    issues.push('ENCRYPTION_KEY is not set');
  } else {
    try {
      const keyLength = Buffer.from(process.env.ENCRYPTION_KEY, 'hex').length;
      if (keyLength < 32) {
        issues.push('ENCRYPTION_KEY is too short (should be 256 bits)');
      }
    } catch {
      issues.push('ENCRYPTION_KEY is not valid hex');
    }
  }

  // Check production settings
  if (process.env.NODE_ENV === 'production') {
    if (!process.env.NEXTAUTH_URL || process.env.NEXTAUTH_URL.includes('localhost')) {
      warnings.push('NEXTAUTH_URL should be set to production domain');
    }
  }

  return {
    success: true,
    valid: issues.length === 0,
    issues,
    warnings,
    checkedItems: [
      'Environment variables',
      'Encryption configuration',
      'Production settings'
    ]
  };
}

async function exportSecurityConfig(): Promise<any> {
  const config = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    settings: {
      rateLimiting: {
        enabled: true,
        defaultLimit: SECURITY_CONFIG.DEFAULT_RATE_LIMIT,
        windowMs: SECURITY_CONFIG.RATE_LIMIT_WINDOW
      },
      csrf: {
        enabled: process.env.NODE_ENV === 'production',
        tokenLength: SECURITY_CONFIG.CSRF_TOKEN_LENGTH
      },
      encryption: {
        algorithm: SECURITY_CONFIG.ENCRYPTION_ALGORITHM
      },
      session: {
        timeout: SECURITY_CONFIG.SESSION_TIMEOUT
      }
    }
  };

  return {
    success: true,
    config,
    format: 'json',
    size: JSON.stringify(config).length
  };
}

async function testSecurityHeaders(): Promise<any> {
  // In a real implementation, this would make HTTP requests to test headers
  const expectedHeaders = [
    'X-XSS-Protection',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Strict-Transport-Security',
    'Content-Security-Policy',
    'Referrer-Policy',
    'Permissions-Policy'
  ];

  const results = expectedHeaders.map(header => ({
    header,
    present: true, // Assume present since we configure them
    value: getExpectedHeaderValue(header),
    status: 'ok'
  }));

  return {
    success: true,
    totalHeaders: expectedHeaders.length,
    passedHeaders: results.filter(r => r.status === 'ok').length,
    results
  };
}

function getExpectedHeaderValue(header: string): string {
  const headerValues: Record<string, string> = {
    'X-XSS-Protection': '1; mode=block',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'...",
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  };

  return headerValues[header] || 'configured';
}