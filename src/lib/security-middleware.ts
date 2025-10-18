import { NextRequest, NextResponse } from 'next/server';
import { SecurityHeaders, CSRFProtection, SecurityAudit } from './security';
import { RateLimiters, createRateLimitMiddleware } from './rate-limit';
import { validateAndSanitizeInput } from './input-validation';

// Security middleware configuration
export interface SecurityMiddlewareConfig {
  enableCSRF?: boolean;
  enableRateLimit?: boolean;
  enableSecurityHeaders?: boolean;
  enableInputValidation?: boolean;
  enableAuditLogging?: boolean;
  enableSuspiciousActivityDetection?: boolean;
  trustedOrigins?: string[];
  allowedMethods?: string[];
}

// Default security configuration
const DEFAULT_CONFIG: Required<SecurityMiddlewareConfig> = {
  enableCSRF: true,
  enableRateLimit: true,
  enableSecurityHeaders: true,
  enableInputValidation: true,
  enableAuditLogging: true,
  enableSuspiciousActivityDetection: true,
  trustedOrigins: ['http://localhost:3000', 'https://localhost:3000'],
  allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
};

// Security middleware class
export class SecurityMiddleware {
  private config: Required<SecurityMiddlewareConfig>;

  constructor(config: SecurityMiddlewareConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async process(request: NextRequest): Promise<NextResponse | null> {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const method = request.method;

    // Skip security checks for certain paths
    if (this.shouldSkipSecurity(pathname)) {
      return null;
    }

    try {
      // 1. Security Headers
      const response = NextResponse.next();
      if (this.config.enableSecurityHeaders) {
        this.addSecurityHeaders(response);
      }

      // 2. CORS Check
      const corsResult = this.checkCORS(request);
      if (!corsResult.allowed) {
        return new NextResponse('CORS policy violation', { status: 403 });
      }

      // 3. Method Validation
      if (!this.config.allowedMethods.includes(method)) {
        SecurityAudit.logSecurityEvent({
          type: 'suspicious',
          action: 'invalid_method',
          ip: this.getClientIP(request),
          userAgent: request.headers.get('user-agent') || '',
          details: { method, pathname }
        });
        return new NextResponse('Method not allowed', { status: 405 });
      }

      // 4. Suspicious Activity Detection
      if (this.config.enableSuspiciousActivityDetection) {
        const suspiciousCheck = SecurityAudit.detectSuspiciousActivity(request);
        if (suspiciousCheck.isSuspicious) {
          SecurityAudit.logSecurityEvent({
            type: 'suspicious',
            action: 'suspicious_activity_detected',
            ip: this.getClientIP(request),
            userAgent: request.headers.get('user-agent') || '',
            details: { reasons: suspiciousCheck.reasons, pathname }
          });

          // Block highly suspicious requests
          if (suspiciousCheck.reasons.length > 2) {
            return new NextResponse('Suspicious activity detected', { status: 403 });
          }
        }
      }

      // 5. Rate Limiting
      if (this.config.enableRateLimit) {
        const rateLimitResult = await this.applyRateLimit(request, pathname);
        if (rateLimitResult) {
          return rateLimitResult;
        }
      }

      // 6. CSRF Protection (for state-changing operations)
      if (this.config.enableCSRF && this.requiresCSRFProtection(method, pathname)) {
        const csrfResult = await this.validateCSRF(request);
        if (!csrfResult.valid) {
          SecurityAudit.logSecurityEvent({
            type: 'suspicious',
            action: 'csrf_validation_failed',
            ip: this.getClientIP(request),
            userAgent: request.headers.get('user-agent') || '',
            details: { pathname, reason: csrfResult.reason }
          });
          return new NextResponse('CSRF token validation failed', { status: 403 });
        }
      }

      // 7. Input Validation (for requests with body)
      if (this.config.enableInputValidation && ['POST', 'PUT', 'PATCH'].includes(method)) {
        const inputValidationResult = await this.validateInput(request);
        if (!inputValidationResult.valid) {
          SecurityAudit.logSecurityEvent({
            type: 'suspicious',
            action: 'malicious_input_detected',
            ip: this.getClientIP(request),
            userAgent: request.headers.get('user-agent') || '',
            details: { pathname, errors: inputValidationResult.errors }
          });
          return new NextResponse('Invalid input detected', { status: 400 });
        }
      }

      // 8. Audit Logging
      if (this.config.enableAuditLogging) {
        SecurityAudit.logSecurityEvent({
          type: 'access',
          action: 'request_processed',
          ip: this.getClientIP(request),
          userAgent: request.headers.get('user-agent') || '',
          details: { method, pathname }
        });
      }

      return response;

    } catch (error) {
      console.error('Security middleware error:', error);
      SecurityAudit.logSecurityEvent({
        type: 'error',
        action: 'middleware_error',
        ip: this.getClientIP(request),
        details: { error: error instanceof Error ? error.message : 'Unknown error' }
      });
      
      // Fail securely - allow request but log the error
      return NextResponse.next();
    }
  }

  private shouldSkipSecurity(pathname: string): boolean {
    const skipPaths = [
      '/api/health',
      '/api/status',
      '/_next/',
      '/favicon.ico',
      '/robots.txt',
      '/sitemap.xml',
    ];

    return skipPaths.some(path => pathname.startsWith(path));
  }

  private addSecurityHeaders(response: NextResponse): void {
    const headers = SecurityHeaders.getSecurityHeaders();
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
  }

  private checkCORS(request: NextRequest): { allowed: boolean; reason?: string } {
    const origin = request.headers.get('origin');
    
    // Allow same-origin requests
    if (!origin) {
      return { allowed: true };
    }

    // Check against trusted origins
    if (this.config.trustedOrigins.includes(origin)) {
      return { allowed: true };
    }

    // Allow localhost in development
    if (process.env.NODE_ENV === 'development' && origin.includes('localhost')) {
      return { allowed: true };
    }

    return { allowed: false, reason: 'Origin not allowed' };
  }

  private async applyRateLimit(request: NextRequest, pathname: string): Promise<NextResponse | null> {
    let limiter;

    // Choose appropriate rate limiter based on path
    if (pathname.startsWith('/api/auth/')) {
      limiter = RateLimiters.auth;
    } else if (pathname.includes('/bid')) {
      limiter = RateLimiters.bidding;
    } else if (pathname.includes('/upload')) {
      limiter = RateLimiters.upload;
    } else if (pathname.includes('/search')) {
      limiter = RateLimiters.search;
    } else if (pathname.includes('/payment')) {
      limiter = RateLimiters.payment;
    } else {
      limiter = RateLimiters.api;
    }

    const middleware = createRateLimitMiddleware(limiter);
    const result = await middleware(request);

    if (result instanceof Response) {
      SecurityAudit.logSecurityEvent({
        type: 'suspicious',
        action: 'rate_limit_exceeded',
        ip: this.getClientIP(request),
        userAgent: request.headers.get('user-agent') || '',
        details: { pathname }
      });
      return result;
    }

    return null;
  }

  private requiresCSRFProtection(method: string, pathname: string): boolean {
    // CSRF protection for state-changing operations
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return false;
    }

    // Skip CSRF for certain API endpoints (like webhooks)
    const skipCSRFPaths = [
      '/api/webhooks/',
      '/api/auth/callback/',
    ];

    return !skipCSRFPaths.some(path => pathname.startsWith(path));
  }

  private async validateCSRF(request: NextRequest): Promise<{ valid: boolean; reason?: string }> {
    try {
      // Get CSRF token from request
      const token = CSRFProtection.getTokenFromRequest(request);
      if (!token) {
        return { valid: false, reason: 'CSRF token missing' };
      }

      // Get session token (this would typically come from session/cookie)
      const sessionToken = request.cookies.get('csrf-token')?.value;
      if (!sessionToken) {
        return { valid: false, reason: 'Session CSRF token missing' };
      }

      // Validate token
      const isValid = CSRFProtection.validateToken(token, sessionToken);
      return { 
        valid: isValid, 
        reason: isValid ? undefined : 'CSRF token invalid' 
      };

    } catch (error) {
      return { valid: false, reason: 'CSRF validation error' };
    }
  }

  private async validateInput(request: NextRequest): Promise<{ valid: boolean; errors?: string[] }> {
    try {
      const contentType = request.headers.get('content-type') || '';
      
      if (contentType.includes('application/json')) {
        const body = await request.clone().text();
        if (body) {
          const validation = validateAndSanitizeInput(body, 'string');
          return {
            valid: validation.isValid,
            errors: validation.errors
          };
        }
      }

      // Validate URL parameters
      const url = new URL(request.url);
      for (const [key, value] of url.searchParams.entries()) {
        const validation = validateAndSanitizeInput(value, 'string');
        if (!validation.isValid) {
          return {
            valid: false,
            errors: [`Parameter ${key}: ${validation.errors.join(', ')}`]
          };
        }
      }

      return { valid: true };

    } catch (error) {
      return { valid: false, errors: ['Input validation error'] };
    }
  }

  private getClientIP(request: NextRequest): string {
    return request.ip || 
           request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
           request.headers.get('x-real-ip') ||
           'unknown';
  }
}

// Middleware factory functions
export function createSecurityMiddleware(config?: SecurityMiddlewareConfig) {
  const middleware = new SecurityMiddleware(config);
  return (request: NextRequest) => middleware.process(request);
}

// Specific middleware for different environments
export const developmentSecurityMiddleware = createSecurityMiddleware({
  enableCSRF: false, // Disable CSRF in development for easier testing
  enableRateLimit: false, // Disable rate limiting in development
  trustedOrigins: ['http://localhost:3000', 'http://localhost:3001'],
});

export const productionSecurityMiddleware = createSecurityMiddleware({
  enableCSRF: true,
  enableRateLimit: true,
  enableSecurityHeaders: true,
  enableInputValidation: true,
  enableAuditLogging: true,
  enableSuspiciousActivityDetection: true,
  trustedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || [],
});

// API route security wrapper
export function withSecurity<T extends any[]>(
  handler: (...args: T) => Promise<Response>,
  config?: SecurityMiddlewareConfig
) {
  const securityMiddleware = new SecurityMiddleware(config);

  return async (...args: T): Promise<Response> => {
    const request = args[0] as NextRequest;
    
    // Apply security middleware
    const securityResult = await securityMiddleware.process(request);
    if (securityResult && securityResult.status !== 200) {
      return securityResult;
    }

    // Call original handler
    return handler(...args);
  };
}