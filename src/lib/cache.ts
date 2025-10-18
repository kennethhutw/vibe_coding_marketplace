// Cache configuration and utilities
export interface CacheConfig {
  ttl: number; // Time to live in milliseconds
  maxSize?: number; // Maximum number of items in cache
  staleWhileRevalidate?: number; // Time to serve stale content while revalidating
}

export class MemoryCache<T> {
  private cache = new Map<string, { data: T; timestamp: number; ttl: number }>();
  private maxSize: number;

  constructor(maxSize = 100) {
    this.maxSize = maxSize;
  }

  set(key: string, data: T, ttl: number): void {
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  get(key: string): T | null {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    const isExpired = Date.now() - item.timestamp > item.ttl;
    
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }

  // Get stale data (even if expired)
  getStale(key: string): T | null {
    const item = this.cache.get(key);
    return item ? item.data : null;
  }

  // Check if data is stale but still in cache
  isStale(key: string): boolean {
    const item = this.cache.get(key);
    if (!item) return false;
    
    return Date.now() - item.timestamp > item.ttl;
  }
}

// Global cache instances
export const appCache = new MemoryCache(50);
export const userCache = new MemoryCache(100);
export const auctionCache = new MemoryCache(30);
export const rankingCache = new MemoryCache(10);

// Cache keys generator
export const cacheKeys = {
  app: (id: string) => `app:${id}`,
  apps: (params: string) => `apps:${params}`,
  user: (id: string) => `user:${id}`,
  auction: (id: string) => `auction:${id}`,
  auctions: (params: string) => `auctions:${params}`,
  ranking: (type: string) => `ranking:${type}`,
  search: (query: string, filters: string) => `search:${query}:${filters}`,
  creator: (id: string) => `creator:${id}`,
  reviews: (appId: string) => `reviews:${appId}`,
};

// Cache TTL constants (in milliseconds)
export const cacheTTL = {
  short: 5 * 60 * 1000,      // 5 minutes
  medium: 15 * 60 * 1000,    // 15 minutes
  long: 60 * 60 * 1000,      // 1 hour
  veryLong: 24 * 60 * 60 * 1000, // 24 hours
};

// Browser storage cache utilities
export class BrowserCache {
  private storage: Storage;
  private prefix: string;

  constructor(storage: Storage = localStorage, prefix = 'vibe_cache_') {
    this.storage = storage;
    this.prefix = prefix;
  }

  private getKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  set(key: string, data: any, ttl: number): void {
    try {
      const item = {
        data,
        timestamp: Date.now(),
        ttl,
      };
      this.storage.setItem(this.getKey(key), JSON.stringify(item));
    } catch (error) {
      console.warn('Failed to set cache item:', error);
    }
  }

  get<T>(key: string): T | null {
    try {
      const itemStr = this.storage.getItem(this.getKey(key));
      if (!itemStr) return null;

      const item = JSON.parse(itemStr);
      const isExpired = Date.now() - item.timestamp > item.ttl;

      if (isExpired) {
        this.delete(key);
        return null;
      }

      return item.data;
    } catch (error) {
      console.warn('Failed to get cache item:', error);
      return null;
    }
  }

  delete(key: string): void {
    try {
      this.storage.removeItem(this.getKey(key));
    } catch (error) {
      console.warn('Failed to delete cache item:', error);
    }
  }

  clear(): void {
    try {
      const keys = Object.keys(this.storage);
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          this.storage.removeItem(key);
        }
      });
    } catch (error) {
      console.warn('Failed to clear cache:', error);
    }
  }

  // Clean expired items
  cleanup(): void {
    try {
      const keys = Object.keys(this.storage);
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          const itemStr = this.storage.getItem(key);
          if (itemStr) {
            try {
              const item = JSON.parse(itemStr);
              const isExpired = Date.now() - item.timestamp > item.ttl;
              if (isExpired) {
                this.storage.removeItem(key);
              }
            } catch {
              // Invalid JSON, remove it
              this.storage.removeItem(key);
            }
          }
        }
      });
    } catch (error) {
      console.warn('Failed to cleanup cache:', error);
    }
  }
}

// Global browser cache instances
export const localCache = new BrowserCache(
  typeof window !== 'undefined' ? localStorage : undefined as any
);

export const sessionCache = new BrowserCache(
  typeof window !== 'undefined' ? sessionStorage : undefined as any,
  'vibe_session_'
);

// Cache invalidation utilities
export function invalidateCache(pattern: string): void {
  // Invalidate memory caches
  [appCache, userCache, auctionCache, rankingCache].forEach(cache => {
    const keys = Array.from((cache as any).cache.keys());
    keys.forEach(key => {
      if (key.includes(pattern)) {
        cache.delete(key);
      }
    });
  });

  // Invalidate browser caches
  if (typeof window !== 'undefined') {
    [localCache, sessionCache].forEach(cache => {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.includes(pattern)) {
          const cleanKey = key.replace(cache['prefix'], '');
          cache.delete(cleanKey);
        }
      });
    });
  }
}

// Preload utilities
export async function preloadData<T>(
  key: string,
  fetcher: () => Promise<T>,
  cache: MemoryCache<T>,
  ttl: number
): Promise<T> {
  // Check if data is already in cache
  const cached = cache.get(key);
  if (cached) {
    return cached;
  }

  // Fetch and cache data
  try {
    const data = await fetcher();
    cache.set(key, data, ttl);
    return data;
  } catch (error) {
    console.error('Failed to preload data:', error);
    throw error;
  }
}

// Stale-while-revalidate pattern
export async function staleWhileRevalidate<T>(
  key: string,
  fetcher: () => Promise<T>,
  cache: MemoryCache<T>,
  ttl: number,
  staleTime: number = ttl * 2
): Promise<T> {
  const cached = cache.get(key);
  
  if (cached) {
    return cached;
  }

  // Check for stale data
  const stale = cache.getStale(key);
  if (stale && cache.isStale(key)) {
    // Return stale data immediately and revalidate in background
    fetcher()
      .then(data => cache.set(key, data, ttl))
      .catch(error => console.error('Background revalidation failed:', error));
    
    return stale;
  }

  // No cached data, fetch fresh
  const data = await fetcher();
  cache.set(key, data, ttl);
  return data;
}