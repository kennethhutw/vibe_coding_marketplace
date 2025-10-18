import { describe, it, expect, beforeEach } from 'vitest';
import { 
  PasswordSecurity, 
  DataEncryption, 
  CSRFProtection, 
  SecurityHeaders,
  InputSanitizer 
} from '@/lib/security';

describe('Security Library', () => {
  describe('PasswordSecurity', () => {
    it('should hash passwords securely', async () => {
      const password = 'TestPassword123!';
      const hash = await PasswordSecurity.hash(password);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(50);
    });

    it('should verify passwords correctly', async () => {
      const password = 'TestPassword123!';
      const hash = await PasswordSecurity.hash(password);
      
      const isValid = await PasswordSecurity.verify(password, hash);
      const isInvalid = await PasswordSecurity.verify('WrongPassword', hash);
      
      expect(isValid).toBe(true);
      expect(isInvalid).toBe(false);
    });

    it('should validate password strength', () => {
      const strongPassword = 'StrongPass123!';
      const weakPassword = 'weak';
      
      const strongResult = PasswordSecurity.validateStrength(strongPassword);
      const weakResult = PasswordSecurity.validateStrength(weakPassword);
      
      expect(strongResult.isValid).toBe(true);
      expect(strongResult.score).toBeGreaterThan(3);
      
      expect(weakResult.isValid).toBe(false);
      expect(weakResult.errors.length).toBeGreaterThan(0);
    });
  });

  describe('DataEncryption', () => {
    beforeEach(() => {
      // Set test encryption key
      process.env.ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
    });

    it('should encrypt and decrypt data correctly', () => {
      const originalData = 'Sensitive information';
      
      const encrypted = DataEncryption.encrypt(originalData);
      const decrypted = DataEncryption.decrypt(encrypted);
      
      expect(encrypted).toBeDefined();
      expect(encrypted).not.toBe(originalData);
      expect(decrypted).toBe(originalData);
    });

    it('should produce different encrypted values for same input', () => {
      const data = 'Same data';
      
      const encrypted1 = DataEncryption.encrypt(data);
      const encrypted2 = DataEncryption.encrypt(data);
      
      expect(encrypted1).not.toBe(encrypted2);
      expect(DataEncryption.decrypt(encrypted1)).toBe(data);
      expect(DataEncryption.decrypt(encrypted2)).toBe(data);
    });

    it('should throw error for invalid encrypted data', () => {
      expect(() => {
        DataEncryption.decrypt('invalid:encrypted:data');
      }).toThrow('Decryption failed');
    });
  });

  describe('CSRFProtection', () => {
    it('should generate CSRF tokens', () => {
      const token1 = CSRFProtection.generateToken();
      const token2 = CSRFProtection.generateToken();
      
      expect(token1).toBeDefined();
      expect(token2).toBeDefined();
      expect(token1).not.toBe(token2);
      expect(token1.length).toBe(64); // 32 bytes = 64 hex chars
    });

    it('should validate CSRF tokens correctly', () => {
      const token = CSRFProtection.generateToken();
      
      const validResult = CSRFProtection.validateToken(token, token);
      const invalidResult = CSRFProtection.validateToken(token, 'different-token');
      const emptyResult = CSRFProtection.validateToken('', token);
      
      expect(validResult).toBe(true);
      expect(invalidResult).toBe(false);
      expect(emptyResult).toBe(false);
    });
  });

  describe('SecurityHeaders', () => {
    it('should return comprehensive security headers', () => {
      const headers = SecurityHeaders.getSecurityHeaders();
      
      expect(headers).toHaveProperty('X-XSS-Protection');
      expect(headers).toHaveProperty('X-Content-Type-Options');
      expect(headers).toHaveProperty('X-Frame-Options');
      expect(headers).toHaveProperty('Strict-Transport-Security');
      expect(headers).toHaveProperty('Content-Security-Policy');
      expect(headers).toHaveProperty('Referrer-Policy');
      expect(headers).toHaveProperty('Permissions-Policy');
      
      expect(headers['X-Frame-Options']).toBe('DENY');
      expect(headers['X-Content-Type-Options']).toBe('nosniff');
    });
  });

  describe('InputSanitizer', () => {
    it('should sanitize HTML input', () => {
      const maliciousHtml = '<script>alert("xss")</script><p>Safe content</p>';
      const sanitized = InputSanitizer.sanitizeHtml(maliciousHtml);
      
      expect(sanitized).not.toContain('<script>');
      expect(sanitized).not.toContain('alert');
      expect(sanitized).toContain('<p>Safe content</p>');
    });

    it('should sanitize string input', () => {
      const maliciousString = '<script>alert("xss")</script>Normal text';
      const sanitized = InputSanitizer.sanitizeString(maliciousString);
      
      expect(sanitized).not.toContain('<');
      expect(sanitized).not.toContain('>');
      expect(sanitized).toContain('Normal text');
    });

    it('should sanitize email addresses', () => {
      const emails = [
        'TEST@EXAMPLE.COM',
        '  user@domain.com  ',
        'user+tag@domain.com',
        'invalid<script>@domain.com'
      ];
      
      const sanitized = emails.map(email => InputSanitizer.sanitizeEmail(email));
      
      expect(sanitized[0]).toBe('test@example.com');
      expect(sanitized[1]).toBe('user@domain.com');
      expect(sanitized[2]).toBe('user+tag@domain.com');
      expect(sanitized[3]).not.toContain('<script>');
    });

    it('should sanitize URLs', () => {
      const validUrl = 'https://example.com/path?param=value';
      const invalidUrl = 'javascript:alert("xss")';
      const malformedUrl = 'not-a-url';
      
      expect(InputSanitizer.sanitizeUrl(validUrl)).toBe(validUrl);
      expect(InputSanitizer.sanitizeUrl(invalidUrl)).toBe('');
      expect(InputSanitizer.sanitizeUrl(malformedUrl)).toBe('');
    });

    it('should limit string length', () => {
      const longString = 'a'.repeat(2000);
      const sanitized = InputSanitizer.sanitizeString(longString);
      
      expect(sanitized.length).toBeLessThanOrEqual(1000);
    });
  });
});