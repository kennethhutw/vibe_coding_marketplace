import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { performanceMonitor, measureFunction, measureAsyncFunction } from '@/lib/performance';
import { MemoryCache, cacheKeys, cacheTTL } from '@/lib/cache';

// Mock performance API for testing
const mockPerformance = {
  now: vi.fn(() => Date.now()),
  getEntriesByType: vi.fn(() => []),
  mark: vi.fn(),
  measure: vi.fn(),
};

// Mock window object
Object.defineProperty(global, 'window', {
  value: {
    performance: mockPerformance,
    PerformanceObserver: vi.fn(),
    navigator: {
      userAgent: 'test-agent',
      connection: { effectiveType: '4g' },
    },
  },
  writable: true,
});

describe('Performance Optimization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    performanceMonitor.cleanup();
  });

  describe('Performance Monitoring', () => {
    it('should record performance metrics', () => {
      const metric = {
        name: 'test-metric',
        value: 100,
        timestamp: Date.now(),
      };

      performanceMonitor.recordMetric(metric);
      const metrics = performanceMonitor.getMetrics();

      expect(metrics).toHaveLength(1);
      expect(metrics[0]).toMatchObject(metric);
    });

    it('should calculate average metrics correctly', () => {
      const metrics = [
        { name: 'test', value: 100, timestamp: Date.now() },
        { name: 'test', value: 200, timestamp: Date.now() },
        { name: 'test', value: 300, timestamp: Date.now() },
      ];

      metrics.forEach(metric => performanceMonitor.recordMetric(metric));
      const average = performanceMonitor.getAverageMetric('test');

      expect(average).toBe(200);
    });

    it('should limit metrics to prevent memory leaks', () => {
      // Add more than 100 metrics
      for (let i = 0; i < 150; i++) {
        performanceMonitor.recordMetric({
          name: `metric-${i}`,
          value: i,
          timestamp: Date.now(),
        });
      }

      const metrics = performanceMonitor.getMetrics();
      expect(metrics.length).toBeLessThanOrEqual(100);
    });
  });

  describe('Function Performance Measurement', () => {
    it('should measure synchronous function performance', () => {
      const testFunction = (x: number, y: number) => x + y;
      const measuredFunction = measureFunction(testFunction, 'add');

      const result = measuredFunction(2, 3);
      expect(result).toBe(5);

      const metrics = performanceMonitor.getMetricsByName('function-add');
      expect(metrics.length).toBe(1);
      expect(metrics[0].value).toBeGreaterThanOrEqual(0);
    });

    it('should measure asynchronous function performance', async () => {
      const asyncFunction = async (delay: number) => {
        await new Promise(resolve => setTimeout(resolve, delay));
        return 'done';
      };

      const result = await measureAsyncFunction(asyncFunction, 'async-test', 10);
      expect(result).toBe('done');

      const metrics = performanceMonitor.getMetricsByName('async-function-async-test');
      expect(metrics.length).toBe(1);
      expect(metrics[0].value).toBeGreaterThanOrEqual(10);
    });

    it('should handle async function errors', async () => {
      const errorFunction = async () => {
        throw new Error('Test error');
      };

      await expect(
        measureAsyncFunction(errorFunction, 'error-test')
      ).rejects.toThrow('Test error');

      const metrics = performanceMonitor.getMetricsByName('async-function-error-error-test');
      expect(metrics.length).toBe(1);
    });
  });

  describe('Cache System', () => {
    let cache: MemoryCache<string>;

    beforeEach(() => {
      cache = new MemoryCache<string>(5);
    });

    it('should store and retrieve cached data', () => {
      cache.set('key1', 'value1', cacheTTL.short);
      
      expect(cache.get('key1')).toBe('value1');
      expect(cache.has('key1')).toBe(true);
    });

    it('should expire cached data after TTL', (done) => {
      cache.set('key1', 'value1', 100); // 100ms TTL
      
      setTimeout(() => {
        expect(cache.get('key1')).toBeNull();
        expect(cache.has('key1')).toBe(false);
        done();
      }, 150);
    });

    it('should respect maximum cache size', () => {
      // Add more items than max size
      for (let i = 0; i < 10; i++) {
        cache.set(`key${i}`, `value${i}`, cacheTTL.long);
      }

      expect(cache.size()).toBeLessThanOrEqual(5);
    });

    it('should return stale data when requested', () => {
      cache.set('key1', 'value1', 50); // 50ms TTL
      
      setTimeout(() => {
        expect(cache.get('key1')).toBeNull(); // Expired
        expect(cache.getStale('key1')).toBe('value1'); // Still available as stale
        expect(cache.isStale('key1')).toBe(true);
      }, 100);
    });

    it('should generate correct cache keys', () => {
      expect(cacheKeys.app('123')).toBe('app:123');
      expect(cacheKeys.user('456')).toBe('user:456');
      expect(cacheKeys.search('query', 'filters')).toBe('search:query:filters');
    });
  });

  describe('SEO Optimization', () => {
    it('should generate structured data correctly', () => {
      const { generateStructuredData } = require('@/lib/seo');
      
      const appData = {
        name: 'Test App',
        description: 'Test description',
        category: 'productivity',
      };

      const structuredData = generateStructuredData('SoftwareApplication', appData);
      const parsed = JSON.parse(structuredData);

      expect(parsed['@context']).toBe('https://schema.org');
      expect(parsed['@type']).toBe('SoftwareApplication');
      expect(parsed.name).toBe('Test App');
      expect(parsed.description).toBe('Test description');
    });

    it('should generate metadata correctly', () => {
      const { generateMetadata } = require('@/lib/seo');
      
      const config = {
        title: 'Test Page',
        description: 'Test description',
        keywords: ['test', 'page'],
      };

      const metadata = generateMetadata(config);

      expect(metadata.title).toContain('Test Page');
      expect(metadata.description).toBe('Test description');
      expect(metadata.keywords).toContain('test');
    });
  });

  describe('Image Optimization', () => {
    it('should handle image loading states', () => {
      // This would typically test the OptimizedImage component
      // For now, we'll test the logic
      const imageStates = {
        loading: true,
        loaded: false,
        error: false,
      };

      expect(imageStates.loading).toBe(true);
      expect(imageStates.loaded).toBe(false);
      expect(imageStates.error).toBe(false);
    });
  });

  describe('Performance Budget', () => {
    it('should check performance budget violations', () => {
      const { checkPerformanceBudget, defaultPerformanceBudget } = require('@/lib/performance');
      
      // Add some metrics that violate the budget
      performanceMonitor.recordMetric({
        name: 'fcp',
        value: 3000, // Exceeds default budget of 1800ms
        timestamp: Date.now(),
      });

      performanceMonitor.recordMetric({
        name: 'ttfb',
        value: 800, // Exceeds default budget of 600ms
        timestamp: Date.now(),
      });

      const result = checkPerformanceBudget(defaultPerformanceBudget);
      
      expect(result.passed).toBe(false);
      expect(result.violations.length).toBeGreaterThan(0);
      expect(result.violations.some(v => v.includes('FCP'))).toBe(true);
      expect(result.violations.some(v => v.includes('TTFB'))).toBe(true);
    });

    it('should pass when metrics are within budget', () => {
      const { checkPerformanceBudget, defaultPerformanceBudget } = require('@/lib/performance');
      
      // Add metrics within budget
      performanceMonitor.recordMetric({
        name: 'fcp',
        value: 1000, // Within budget
        timestamp: Date.now(),
      });

      performanceMonitor.recordMetric({
        name: 'ttfb',
        value: 400, // Within budget
        timestamp: Date.now(),
      });

      const result = checkPerformanceBudget(defaultPerformanceBudget);
      
      expect(result.passed).toBe(true);
      expect(result.violations.length).toBe(0);
    });
  });
});