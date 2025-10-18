import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';

// Security configuration
export const SECURITY_CONFIG = {
  // Password requirements
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_REQUIRE_UPPERCASE: true,
  PASSWORD_REQUIRE_LOWERCASE: true,
  PASSWORD_REQUIRE_NUMBERS: true,
  PASSWORD_REQUIRE_SYMBOLS: true,
  
  // Session security
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
  CSRF_TOKEN_LENGTH: 32,
  
  // Rate limiting
  DEFAULT_RATE_LIMIT: 100, // requests per window
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  
  // Encryption
  ENCRYPTION_ALGORITHM: 'aes-256-gcm',
  KEY_LENGTH: 32,
  IV_LENGTH: 16,
  TAG_LENGTH: 16,
} as const;

// Password security utilities
export class PasswordSecurity {
  static async hash(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  static async verify(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static validateStrength(password: string): {
    isValid: boolean;
    errors: string[];
    score: number;
  } {
    const errors: string[] = [];
    let score = 0;

    if (password.length < SECURITY_CONFIG.PASSWORD_MIN_LENGTH) {
      errors.push(`Password must be at least ${SECURITY_CONFIG.PASSWORD_MIN_LENGTH} characters long`);
    } else {
      score += 1;
    }

    if (SECURITY_CONFIG.PASSWORD_REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    } else {
      score += 1;
    }

    if (SECURITY_CONFIG.PASSWORD_REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    } else {
      score += 1;
    }

    if (SECURITY_CONFIG.PASSWORD_REQUIRE_NUMBERS && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    } else {
      score += 1;
    }

    if (SECURITY_CONFIG.PASSWORD_REQUIRE_SYMBOLS && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    } else {
      score += 1;
    }

    return {
      isValid: errors.length === 0,
      errors,
      score: Math.min(score, 5)
    };
  }
}

// Data encryption utilities using Web Crypto API
export class DataEncryption {
  private static async getKey(): Promise<CryptoKey> {
    const keyString = process.env.ENCRYPTION_KEY;
    if (!keyString) {
      throw new Error('ENCRYPTION_KEY environment variable is required');
    }
    
    const keyBuffer = new Uint8Array(Buffer.from(keyString, 'hex'));
    return await crypto.subtle.importKey(
      'raw',
      keyBuffer,
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt']
    );
  }

  static async encrypt(text: string): Promise<string> {
    try {
      const key = await this.getKey();
      const iv = crypto.getRandomValues(new Uint8Array(SECURITY_CONFIG.IV_LENGTH));
      const encoder = new TextEncoder();
      const data = encoder.encode(text);
      
      const encrypted = await crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        key,
        data
      );
      
      const encryptedArray = new Uint8Array(encrypted);
      
      // Combine IV and encrypted data
      const result = new Uint8Array(iv.length + encryptedArray.length);
      result.set(iv);
      result.set(encryptedArray, iv.length);
      
      return Buffer.from(result).toString('hex');
    } catch (error) {
      throw new Error('Encryption failed');
    }
  }

  static async decrypt(encryptedData: string): Promise<string> {
    try {
      const key = await this.getKey();
      const data = new Uint8Array(Buffer.from(encryptedData, 'hex'));
      
      const iv = data.slice(0, SECURITY_CONFIG.IV_LENGTH);
      const encrypted = data.slice(SECURITY_CONFIG.IV_LENGTH);
      
      const decrypted = await crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        key,
        encrypted
      );
      
      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
    } catch (error) {
      throw new Error('Decryption failed');
    }
  }
}

// CSRF token utilities using Web Crypto API
export class CSRFProtection {
  static generateToken(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(SECURITY_CONFIG.CSRF_TOKEN_LENGTH));
    return Buffer.from(bytes).toString('hex');
  }

  static validateToken(token: string, sessionToken: string): boolean {
    if (!token || !sessionToken) {
      return false;
    }
    
    // Timing-safe comparison
    const tokenBuffer = Buffer.from(token, 'hex');
    const sessionBuffer = Buffer.from(sessionToken, 'hex');
    
    if (tokenBuffer.length !== sessionBuffer.length) {
      return false;
    }
    
    let result = 0;
    for (let i = 0; i < tokenBuffer.length; i++) {
      result |= tokenBuffer[i] ^ sessionBuffer[i];
    }
    
    return result === 0;
  }

  static getTokenFromRequest(request: NextRequest): string | null {
    // Check header first
    const headerToken = request.headers.get('x-csrf-token');
    if (headerToken) {
      return headerToken;
    }

    // Check form data for POST requests
    const contentType = request.headers.get('content-type');
    if (contentType?.includes('application/x-www-form-urlencoded')) {
      // This would need to be handled in the actual request processing
      return null;
    }

    return null;
  }
}

// Security headers utilities
export class SecurityHeaders {
  static getSecurityHeaders(): Record<string, string> {
    return {
      // Prevent XSS attacks
      'X-XSS-Protection': '1; mode=block',
      
      // Prevent content type sniffing
      'X-Content-Type-Options': 'nosniff',
      
      // Prevent clickjacking
      'X-Frame-Options': 'DENY',
      
      // Enforce HTTPS
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      
      // Content Security Policy
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        "connect-src 'self' https://api.stripe.com",
        "frame-src https://js.stripe.com"
      ].join('; '),
      
      // Referrer policy
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      
      // Permissions policy
      'Permissions-Policy': [
        'camera=()',
        'microphone=()',
        'geolocation=()',
        'payment=(self)'
      ].join(', ')
    };
  }
}

// Input sanitization utilities
export class InputSanitizer {
  static sanitizeHtml(input: string): string {
    if (!input) return '';
    
    // Remove potentially dangerous HTML tags and attributes
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
      .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/vbscript:/gi, '')
      .replace(/data:/gi, '');
  }

  static sanitizeString(input: string): string {
    if (!input) return '';
    
    return input
      .trim()
      .replace(/[<>]/g, '')
      .substring(0, 1000); // Limit length
  }

  static sanitizeEmail(email: string): string {
    if (!email) return '';
    
    return email
      .toLowerCase()
      .trim()
      .replace(/[^\w@.-]/g, '');
  }

  static sanitizeUrl(url: string): string {
    if (!url) return '';
    
    try {
      const parsed = new URL(url);
      
      // Only allow http and https protocols
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return '';
      }
      
      return parsed.toString();
    } catch {
      return '';
    }
  }
}

// Security audit utilities
export class SecurityAudit {
  static logSecurityEvent(event: {
    type: 'auth' | 'access' | 'error' | 'suspicious';
    action: string;
    userId?: string;
    ip?: string;
    userAgent?: string;
    details?: any;
  }): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'security',
      ...event
    };

    console.log('[SECURITY]', JSON.stringify(logEntry));
    
    // In production, this should be sent to a security monitoring service
    // Example: send to Sentry, DataDog, or custom security service
  }

  static detectSuspiciousActivity(request: NextRequest): {
    isSuspicious: boolean;
    reasons: string[];
  } {
    const reasons: string[] = [];
    const userAgent = request.headers.get('user-agent') || '';
    const ip = request.ip || request.headers.get('x-forwarded-for') || '';

    // Check for common bot patterns
    if (/bot|crawler|spider|scraper/i.test(userAgent)) {
      reasons.push('Bot-like user agent detected');
    }

    // Check for suspicious headers
    const suspiciousHeaders = ['x-forwarded-host', 'x-real-ip'];
    for (const header of suspiciousHeaders) {
      if (request.headers.get(header)) {
        reasons.push(`Suspicious header detected: ${header}`);
      }
    }

    // Check for SQL injection patterns in URL
    const url = request.url;
    const sqlPatterns = [
      /union\s+select/i,
      /drop\s+table/i,
      /insert\s+into/i,
      /delete\s+from/i,
      /update\s+set/i,
      /exec\s*\(/i,
      /script\s*>/i
    ];

    for (const pattern of sqlPatterns) {
      if (pattern.test(url)) {
        reasons.push('SQL injection pattern detected in URL');
        break;
      }
    }

    return {
      isSuspicious: reasons.length > 0,
      reasons
    };
  }
}