import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { RateLimiter, RateLimiters, createRateLimitMiddleware, UserRateLimiter } from '@/lib/rate-limit';

// Mock NextRequest
function createMockRequest(ip: string = '127.0.0.1'): NextRequest {
  const request = {
    headers: new Map([
      ['x-forwarded-for', ip],
      ['user-agent', 'test-agent']
    ]),
    ip
  } as any;
  
  request.headers.get = (key: string) => request.headers.get(key);
  
  return request as NextRequest;
}

describe('Rate Limiting', () => {
  describe('RateLimiter', () => {
    let rateLimiter: RateLimiter;

    beforeEach(() => {
      rateLimiter = new RateLimiter({
        windowMs: 60000, // 1 minute
        maxRequests: 5
      });
    });

    it('should allow requests within limit', async () => {
      const request = createMockRequest();
      
      for (let i = 0; i < 5; i++) {
        const result = await rateLimiter.checkLimit(request);
        expect(result.allowed).toBe(true);
        expect(result.remaining).toBe(4 - i);
      }
    });

    it('should block requests exceeding limit', async () => {
      const request = createMockRequest();
      
      // Use up the limit
      for (let i = 0; i < 5; i++) {
        await rateLimiter.checkLimit(request);
      }
      
      // Next request should be blocked
      const result = await rateLimiter.checkLimit(request);
      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
      expect(result.retryAfter).toBeGreaterThan(0);
    });

    it('should handle different IPs separately', async () => {
      const request1 = createMockRequest('192.168.1.1');
      const request2 = createMockRequest('192.168.1.2');
      
      // Use up limit for first IP
      for (let i = 0; i < 5; i++) {
        await rateLimiter.checkLimit(request1);
      }
      
      const result1 = await rateLimiter.checkLimit(request1);
      const result2 = await rateLimiter.checkLimit(request2);
      
      expect(result1.allowed).toBe(false);
      expect(result2.allowed).toBe(true);
    });

    it('should use custom key generator', async () => {
      const customRateLimiter = new RateLimiter({
        windowMs: 60000,
        maxRequests: 3,
        keyGenerator: (request) => `custom:${request.headers.get('user-agent')}`
      });
      
      const request1 = createMockRequest('192.168.1.1');
      const request2 = createMockRequest('192.168.1.2');
      
      // Both requests have same user agent, so should share limit
      for (let i = 0; i < 3; i++) {
        await customRateLimiter.checkLimit(request1);
      }
      
      const result = await customRateLimiter.checkLimit(request2);
      expect(result.allowed).toBe(false);
    });

    it('should call onLimitReached callback', async () => {
      const onLimitReached = vi.fn();
      const callbackRateLimiter = new RateLimiter({
        windowMs: 60000,
        maxRequests: 2,
        onLimitReached
      });
      
      const request = createMockRequest();
      
      // Use up the limit
      await callbackRateLimiter.checkLimit(request);
      await callbackRateLimiter.checkLimit(request);
      
      // This should trigger the callback
      await callbackRateLimiter.checkLimit(request);
      
      expect(onLimitReached).toHaveBeenCalledTimes(1);
    });
  });

  describe('Predefined Rate Limiters', () => {
    it('should have different limits for different endpoints', async () => {
      const request = createMockRequest();
      
      const apiResult = await RateLimiters.api.checkLimit(request);
      const authResult = await RateLimiters.auth.checkLimit(request);
      const paymentResult = await RateLimiters.payment.checkLimit(request);
      
      expect(apiResult.limit).toBe(100);
      expect(authResult.limit).toBe(5);
      expect(paymentResult.limit).toBe(10);
    });
  });

  describe('Rate Limit Middleware', () => {
    it('should create middleware that blocks excessive requests', async () => {
      const testLimiter = new RateLimiter({
        windowMs: 60000,
        maxRequests: 2
      });
      
      const middleware = createRateLimitMiddleware(testLimiter);
      const request = createMockRequest();
      
      // First two requests should pass
      let result = await middleware(request);
      expect(result).toHaveProperty('headers');
      
      result = await middleware(request);
      expect(result).toHaveProperty('headers');
      
      // Third request should be blocked
      result = await middleware(request);
      expect(result).toBeInstanceOf(Response);
      
      if (result instanceof Response) {
        expect(result.status).toBe(429);
        const body = await result.json();
        expect(body.error).toBe('Too Many Requests');
      }
    });

    it('should include rate limit headers', async () => {
      const testLimiter = new RateLimiter({
        windowMs: 60000,
        maxRequests: 5
      });
      
      const middleware = createRateLimitMiddleware(testLimiter);
      const request = createMockRequest();
      
      const result = await middleware(request);
      
      if (result && 'headers' in result) {
        expect(result.headers).toHaveProperty('X-RateLimit-Limit');
        expect(result.headers).toHaveProperty('X-RateLimit-Remaining');
        expect(result.headers).toHaveProperty('X-RateLimit-Reset');
        
        expect(result.headers['X-RateLimit-Limit']).toBe('5');
        expect(result.headers['X-RateLimit-Remaining']).toBe('4');
      }
    });
  });

  describe('UserRateLimiter', () => {
    let userRateLimiter: UserRateLimiter;

    beforeEach(() => {
      userRateLimiter = new UserRateLimiter();
    });

    it('should limit user-specific actions', async () => {
      const userId = 'user123';
      const action = 'bid_submission';
      const config = { maxRequests: 3, windowMs: 60000 };
      
      // First three actions should be allowed
      for (let i = 0; i < 3; i++) {
        const result = await userRateLimiter.checkUserAction(userId, action, config);
        expect(result.allowed).toBe(true);
        expect(result.remaining).toBe(2 - i);
      }
      
      // Fourth action should be blocked
      const result = await userRateLimiter.checkUserAction(userId, action, config);
      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
    });

    it('should handle different users separately', async () => {
      const config = { maxRequests: 2, windowMs: 60000 };
      
      // Use up limit for user1
      await userRateLimiter.checkUserAction('user1', 'action', config);
      await userRateLimiter.checkUserAction('user1', 'action', config);
      
      const user1Result = await userRateLimiter.checkUserAction('user1', 'action', config);
      const user2Result = await userRateLimiter.checkUserAction('user2', 'action', config);
      
      expect(user1Result.allowed).toBe(false);
      expect(user2Result.allowed).toBe(true);
    });

    it('should handle different actions separately for same user', async () => {
      const userId = 'user123';
      const config = { maxRequests: 2, windowMs: 60000 };
      
      // Use up limit for action1
      await userRateLimiter.checkUserAction(userId, 'action1', config);
      await userRateLimiter.checkUserAction(userId, 'action1', config);
      
      const action1Result = await userRateLimiter.checkUserAction(userId, 'action1', config);
      const action2Result = await userRateLimiter.checkUserAction(userId, 'action2', config);
      
      expect(action1Result.allowed).toBe(false);
      expect(action2Result.allowed).toBe(true);
    });

    it('should reset window after expiration', async () => {
      const userId = 'user123';
      const action = 'test_action';
      const config = { maxRequests: 2, windowMs: 100 }; // Very short window
      
      // Use up the limit
      await userRateLimiter.checkUserAction(userId, action, config);
      await userRateLimiter.checkUserAction(userId, action, config);
      
      let result = await userRateLimiter.checkUserAction(userId, action, config);
      expect(result.allowed).toBe(false);
      
      // Wait for window to expire
      await new Promise(resolve => setTimeout(resolve, 150));
      
      // Should be allowed again
      result = await userRateLimiter.checkUserAction(userId, action, config);
      expect(result.allowed).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should handle store errors gracefully', async () => {
      // Create a rate limiter with a mock store that throws errors
      const errorStore = {
        get: vi.fn().mockRejectedValue(new Error('Store error')),
        set: vi.fn().mockRejectedValue(new Error('Store error')),
        increment: vi.fn().mockRejectedValue(new Error('Store error')),
        delete: vi.fn().mockRejectedValue(new Error('Store error'))
      };
      
      const rateLimiter = new RateLimiter({
        windowMs: 60000,
        maxRequests: 5
      }, errorStore);
      
      const request = createMockRequest();
      
      // Should not throw and should allow request (fail open)
      const result = await rateLimiter.checkLimit(request);
      expect(result.allowed).toBe(true);
    });
  });
});