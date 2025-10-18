import { NextRequest } from 'next/server';

// Rate limit configuration
export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum requests per window
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
  keyGenerator?: (request: NextRequest) => string;
  onLimitReached?: (key: string, request: NextRequest) => void;
}

// Rate limit store interface
export interface RateLimitStore {
  get(key: string): Promise<{ count: number; resetTime: number } | null>;
  set(key: string, value: { count: number; resetTime: number }): Promise<void>;
  increment(key: string): Promise<{ count: number; resetTime: number }>;
  delete(key: string): Promise<void>;
}

// In-memory rate limit store (for development/single instance)
class MemoryRateLimitStore implements RateLimitStore {
  private store = new Map<string, { count: number; resetTime: number }>();

  async get(key: string): Promise<{ count: number; resetTime: number } | null> {
    const entry = this.store.get(key);
    if (!entry) return null;

    // Clean up expired entries
    if (Date.now() > entry.resetTime) {
      this.store.delete(key);
      return null;
    }

    return entry;
  }

  async set(key: string, value: { count: number; resetTime: number }): Promise<void> {
    this.store.set(key, value);
  }

  async increment(key: string): Promise<{ count: number; resetTime: number }> {
    const existing = await this.get(key);
    
    if (!existing) {
      const newEntry = { count: 1, resetTime: Date.now() + 15 * 60 * 1000 }; // 15 minutes
      await this.set(key, newEntry);
      return newEntry;
    }

    existing.count += 1;
    await this.set(key, existing);
    return existing;
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  // Cleanup expired entries periodically
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetTime) {
        this.store.delete(key);
      }
    }
  }
}

// Redis rate limit store (for production)
class RedisRateLimitStore implements RateLimitStore {
  private redis: any; // Redis client would be injected

  constructor(redisClient?: any) {
    this.redis = redisClient;
  }

  async get(key: string): Promise<{ count: number; resetTime: number } | null> {
    if (!this.redis) return null;

    try {
      const data = await this.redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  async set(key: string, value: { count: number; resetTime: number }): Promise<void> {
    if (!this.redis) return;

    try {
      const ttl = Math.max(0, Math.ceil((value.resetTime - Date.now()) / 1000));
      await this.redis.setex(key, ttl, JSON.stringify(value));
    } catch {
      // Handle Redis errors gracefully
    }
  }

  async increment(key: string): Promise<{ count: number; resetTime: number }> {
    const existing = await this.get(key);
    
    if (!existing) {
      const newEntry = { count: 1, resetTime: Date.now() + 15 * 60 * 1000 };
      await this.set(key, newEntry);
      return newEntry;
    }

    existing.count += 1;
    await this.set(key, existing);
    return existing;
  }

  async delete(key: string): Promise<void> {
    if (!this.redis) return;

    try {
      await this.redis.del(key);
    } catch {
      // Handle Redis errors gracefully
    }
  }
}

// Rate limiter class
export class RateLimiter {
  private store: RateLimitStore;
  private config: Required<RateLimitConfig>;

  constructor(config: RateLimitConfig, store?: RateLimitStore) {
    this.config = {
      windowMs: config.windowMs,
      maxRequests: config.maxRequests,
      skipSuccessfulRequests: config.skipSuccessfulRequests ?? false,
      skipFailedRequests: config.skipFailedRequests ?? false,
      keyGenerator: config.keyGenerator ?? this.defaultKeyGenerator,
      onLimitReached: config.onLimitReached ?? (() => {}),
    };

    this.store = store ?? new MemoryRateLimitStore();
  }

  private defaultKeyGenerator(request: NextRequest): string {
    const ip = request.ip || 
               request.headers.get('x-forwarded-for')?.split(',')[0] || 
               request.headers.get('x-real-ip') || 
               'unknown';
    return `rate_limit:${ip}`;
  }

  async checkLimit(request: NextRequest): Promise<{
    allowed: boolean;
    limit: number;
    remaining: number;
    resetTime: number;
    retryAfter?: number;
  }> {
    const key = this.config.keyGenerator(request);
    
    try {
      const current = await this.store.increment(key);
      const remaining = Math.max(0, this.config.maxRequests - current.count);
      const allowed = current.count <= this.config.maxRequests;

      if (!allowed) {
        this.config.onLimitReached(key, request);
      }

      return {
        allowed,
        limit: this.config.maxRequests,
        remaining,
        resetTime: current.resetTime,
        retryAfter: allowed ? undefined : Math.ceil((current.resetTime - Date.now()) / 1000),
      };
    } catch (error) {
      // If rate limiting fails, allow the request but log the error
      console.error('Rate limiting error:', error);
      return {
        allowed: true,
        limit: this.config.maxRequests,
        remaining: this.config.maxRequests,
        resetTime: Date.now() + this.config.windowMs,
      };
    }
  }
}

// Predefined rate limiters for different endpoints
export const RateLimiters = {
  // General API rate limiter
  api: new RateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
  }),

  // Authentication endpoints (more restrictive)
  auth: new RateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5,
    keyGenerator: (request) => {
      const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
      return `auth_limit:${ip}`;
    },
  }),

  // Auction bidding (prevent spam bidding)
  bidding: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10,
    keyGenerator: (request) => {
      const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
      return `bid_limit:${ip}`;
    },
  }),

  // File uploads
  upload: new RateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 20,
    keyGenerator: (request) => {
      const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
      return `upload_limit:${ip}`;
    },
  }),

  // Search endpoints
  search: new RateLimiter({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 30,
    keyGenerator: (request) => {
      const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
      return `search_limit:${ip}`;
    },
  }),

  // Payment endpoints (very restrictive)
  payment: new RateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 10,
    keyGenerator: (request) => {
      const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
      return `payment_limit:${ip}`;
    },
  }),
};

// Rate limit middleware helper
export function createRateLimitMiddleware(limiter: RateLimiter) {
  return async (request: NextRequest) => {
    const result = await limiter.checkLimit(request);
    
    const headers = new Headers();
    headers.set('X-RateLimit-Limit', result.limit.toString());
    headers.set('X-RateLimit-Remaining', result.remaining.toString());
    headers.set('X-RateLimit-Reset', new Date(result.resetTime).toISOString());

    if (!result.allowed) {
      headers.set('Retry-After', result.retryAfter?.toString() || '60');
      
      return new Response(
        JSON.stringify({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please try again later.',
          retryAfter: result.retryAfter,
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            ...Object.fromEntries(headers.entries()),
          },
        }
      );
    }

    return { headers: Object.fromEntries(headers.entries()) };
  };
}

// Distributed rate limiting for user-specific actions
export class UserRateLimiter {
  private store: RateLimitStore;

  constructor(store?: RateLimitStore) {
    this.store = store ?? new MemoryRateLimitStore();
  }

  async checkUserAction(
    userId: string, 
    action: string, 
    config: { maxRequests: number; windowMs: number }
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    const key = `user_limit:${userId}:${action}`;
    
    try {
      const current = await this.store.get(key);
      const now = Date.now();
      
      if (!current || now > current.resetTime) {
        // Create new window
        const newEntry = { count: 1, resetTime: now + config.windowMs };
        await this.store.set(key, newEntry);
        
        return {
          allowed: true,
          remaining: config.maxRequests - 1,
          resetTime: newEntry.resetTime,
        };
      }

      // Increment existing window
      current.count += 1;
      await this.store.set(key, current);

      return {
        allowed: current.count <= config.maxRequests,
        remaining: Math.max(0, config.maxRequests - current.count),
        resetTime: current.resetTime,
      };
    } catch (error) {
      console.error('User rate limiting error:', error);
      return {
        allowed: true,
        remaining: config.maxRequests,
        resetTime: Date.now() + config.windowMs,
      };
    }
  }
}

// Cleanup function for memory store
let cleanupInterval: NodeJS.Timeout | null = null;

export function startRateLimitCleanup(): void {
  if (cleanupInterval) return;

  cleanupInterval = setInterval(() => {
    // Clean up memory stores
    Object.values(RateLimiters).forEach(limiter => {
      if (limiter['store'] instanceof MemoryRateLimitStore) {
        (limiter['store'] as MemoryRateLimitStore).cleanup();
      }
    });
  }, 5 * 60 * 1000); // Clean up every 5 minutes
}

export function stopRateLimitCleanup(): void {
  if (cleanupInterval) {
    clearInterval(cleanupInterval);
    cleanupInterval = null;
  }
}