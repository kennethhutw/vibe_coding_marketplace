import { describe, it, expect } from 'vitest';
import { 
  SecurityValidationSchemas,
  APIValidationSchemas,
  validateInput,
  containsSQLInjection,
  containsXSS,
  validateAndSanitizeInput
} from '@/lib/input-validation';

describe('Input Validation', () => {
  describe('SecurityValidationSchemas', () => {
    it('should validate email addresses', () => {
      const validEmails = [
        'user@example.com',
        'test.email+tag@domain.co.uk',
        'user123@test-domain.com'
      ];
      
      const invalidEmails = [
        'invalid-email',
        '@domain.com',
        'user@',
        'a'.repeat(250) + '@domain.com' // too long
      ];
      
      validEmails.forEach(email => {
        const result = validateInput(SecurityValidationSchemas.email, email);
        expect(result.success).toBe(true);
      });
      
      invalidEmails.forEach(email => {
        const result = validateInput(SecurityValidationSchemas.email, email);
        expect(result.success).toBe(false);
      });
    });

    it('should validate passwords', () => {
      const validPasswords = [
        'StrongPass123!',
        'MySecure@Password1',
        'Complex#Pass99'
      ];
      
      const invalidPasswords = [
        'weak',
        'NoNumbers!',
        'nonumbersorspecial',
        'NOLOWERCASE123!',
        'nouppercase123!'
      ];
      
      validPasswords.forEach(password => {
        const result = validateInput(SecurityValidationSchemas.password, password);
        expect(result.success).toBe(true);
      });
      
      invalidPasswords.forEach(password => {
        const result = validateInput(SecurityValidationSchemas.password, password);
        expect(result.success).toBe(false);
      });
    });

    it('should validate usernames', () => {
      const validUsernames = [
        'user123',
        'test_user',
        'my-username',
        'User_Name-123'
      ];
      
      const invalidUsernames = [
        'ab', // too short
        'user with spaces',
        'user@domain',
        'user#name',
        'a'.repeat(35) // too long
      ];
      
      validUsernames.forEach(username => {
        const result = validateInput(SecurityValidationSchemas.username, username);
        expect(result.success).toBe(true);
      });
      
      invalidUsernames.forEach(username => {
        const result = validateInput(SecurityValidationSchemas.username, username);
        expect(result.success).toBe(false);
      });
    });

    it('should validate URLs', () => {
      const validUrls = [
        'https://example.com',
        'http://test.domain.co.uk/path?param=value',
        'https://subdomain.example.com:8080/path'
      ];
      
      const invalidUrls = [
        'not-a-url',
        'ftp://example.com', // not http/https
        'javascript:alert("xss")',
        'data:text/html,<script>alert("xss")</script>'
      ];
      
      validUrls.forEach(url => {
        const result = validateInput(SecurityValidationSchemas.url, url);
        expect(result.success).toBe(true);
      });
      
      invalidUrls.forEach(url => {
        const result = validateInput(SecurityValidationSchemas.url, url);
        expect(result.success).toBe(false);
      });
    });

    it('should validate numeric inputs with bounds', () => {
      // Price validation
      const validPrices = [0, 1, 100, 999999];
      const invalidPrices = [-1, 1000001, Infinity, NaN];
      
      validPrices.forEach(price => {
        const result = validateInput(SecurityValidationSchemas.price, price);
        expect(result.success).toBe(true);
      });
      
      invalidPrices.forEach(price => {
        const result = validateInput(SecurityValidationSchemas.price, price);
        expect(result.success).toBe(false);
      });
      
      // Rating validation
      const validRatings = [1, 2, 3, 4, 5];
      const invalidRatings = [0, 6, 1.5, -1];
      
      validRatings.forEach(rating => {
        const result = validateInput(SecurityValidationSchemas.rating, rating);
        expect(result.success).toBe(true);
      });
      
      invalidRatings.forEach(rating => {
        const result = validateInput(SecurityValidationSchemas.rating, rating);
        expect(result.success).toBe(false);
      });
    });
  });

  describe('APIValidationSchemas', () => {
    it('should validate user registration data', () => {
      const validRegistration = {
        email: 'user@example.com',
        password: 'StrongPass123!',
        username: 'testuser',
        displayName: 'Test User'
      };
      
      const result = validateInput(APIValidationSchemas.userRegistration, validRegistration);
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
    });

    it('should validate app creation data', () => {
      const validApp = {
        title: 'Test App',
        description: 'This is a test application with sufficient description length',
        category: 'productivity',
        tags: ['test', 'app'],
        pricing: {
          type: 'free' as const,
          currency: 'USD'
        },
        media: {
          logo: 'https://example.com/logo.png',
          screenshots: ['https://example.com/screenshot1.png']
        }
      };
      
      const result = validateInput(APIValidationSchemas.appCreation, validApp);
      expect(result.success).toBe(true);
    });

    it('should validate auction creation data', () => {
      const validAuction = {
        appId: '507f1f77bcf86cd799439011',
        title: 'Test Auction',
        description: 'This is a test auction with sufficient description',
        startingPrice: 100,
        duration: 7
      };
      
      const result = validateInput(APIValidationSchemas.auctionCreation, validAuction);
      expect(result.success).toBe(true);
    });

    it('should validate search parameters', () => {
      const validSearch = {
        query: 'test app',
        category: 'productivity',
        minPrice: 0,
        maxPrice: 100,
        page: 1,
        limit: 20
      };
      
      const result = validateInput(APIValidationSchemas.appSearch, validSearch);
      expect(result.success).toBe(true);
      expect(result.data?.page).toBe(1);
      expect(result.data?.limit).toBe(20);
    });
  });

  describe('SQL Injection Detection', () => {
    it('should detect SQL injection patterns', () => {
      const maliciousInputs = [
        "'; DROP TABLE users; --",
        "1' OR '1'='1",
        "UNION SELECT * FROM users",
        "INSERT INTO users VALUES",
        "DELETE FROM users WHERE",
        "UPDATE users SET password"
      ];
      
      maliciousInputs.forEach(input => {
        expect(containsSQLInjection(input)).toBe(true);
      });
      
      const safeInputs = [
        "normal search query",
        "user@example.com",
        "Product name with numbers 123"
      ];
      
      safeInputs.forEach(input => {
        expect(containsSQLInjection(input)).toBe(false);
      });
    });
  });

  describe('XSS Detection', () => {
    it('should detect XSS patterns', () => {
      const maliciousInputs = [
        '<script>alert("xss")</script>',
        '<iframe src="javascript:alert(1)"></iframe>',
        'javascript:alert("xss")',
        '<img onerror="alert(1)" src="x">',
        '<img src="javascript:alert(1)">'
      ];
      
      maliciousInputs.forEach(input => {
        expect(containsXSS(input)).toBe(true);
      });
      
      const safeInputs = [
        '<p>Safe HTML content</p>',
        'Normal text content',
        'https://example.com/image.jpg'
      ];
      
      safeInputs.forEach(input => {
        expect(containsXSS(input)).toBe(false);
      });
    });
  });

  describe('Input Validation and Sanitization', () => {
    it('should validate and sanitize safe input', () => {
      const safeInput = 'This is safe content';
      const result = validateAndSanitizeInput(safeInput);
      
      expect(result.isValid).toBe(true);
      expect(result.sanitized).toBe(safeInput);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect and report malicious input', () => {
      const maliciousInput = '<script>alert("xss")</script>';
      const result = validateAndSanitizeInput(maliciousInput, 'html');
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.sanitized).not.toContain('<script>');
    });

    it('should sanitize different input types', () => {
      const htmlInput = '<p>Safe</p><script>alert("xss")</script>';
      const emailInput = '  USER@EXAMPLE.COM  ';
      const urlInput = 'https://example.com/path';
      
      const htmlResult = validateAndSanitizeInput(htmlInput, 'html');
      const emailResult = validateAndSanitizeInput(emailInput, 'email');
      const urlResult = validateAndSanitizeInput(urlInput, 'url');
      
      expect(htmlResult.sanitized).toContain('<p>Safe</p>');
      expect(htmlResult.sanitized).not.toContain('<script>');
      
      expect(emailResult.sanitized).toBe('user@example.com');
      expect(urlResult.sanitized).toBe(urlInput);
    });
  });
});