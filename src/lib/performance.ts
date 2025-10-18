// Performance monitoring and analytics utilities

export interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  url?: string;
  userAgent?: string;
  connectionType?: string;
}

export interface WebVitalsMetric {
  name: 'CLS' | 'FID' | 'FCP' | 'LCP' | 'TTFB' | 'INP';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
  navigationType: string;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private observers: PerformanceObserver[] = [];
  private isInitialized = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.init();
    }
  }

  private init() {
    if (this.isInitialized) return;
    
    this.isInitialized = true;
    this.setupPerformanceObservers();
    this.trackNavigationTiming();
    this.trackResourceTiming();
    this.setupWebVitals();
  }

  private setupPerformanceObservers() {
    // Long Task Observer
    if ('PerformanceObserver' in window) {
      try {
        const longTaskObserver = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry) => {
            this.recordMetric({
              name: 'long-task',
              value: entry.duration,
              timestamp: Date.now(),
              url: window.location.href,
            });
          });
        });
        longTaskObserver.observe({ entryTypes: ['longtask'] });
        this.observers.push(longTaskObserver);
      } catch (error) {
        console.warn('Long task observer not supported:', error);
      }

      // Layout Shift Observer
      try {
        const layoutShiftObserver = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              this.recordMetric({
                name: 'layout-shift',
                value: entry.value,
                timestamp: Date.now(),
                url: window.location.href,
              });
            }
          });
        });
        layoutShiftObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.push(layoutShiftObserver);
      } catch (error) {
        console.warn('Layout shift observer not supported:', error);
      }
    }
  }

  private trackNavigationTiming() {
    if ('performance' in window && 'getEntriesByType' in performance) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigation) {
        // DNS lookup time
        this.recordMetric({
          name: 'dns-lookup',
          value: navigation.domainLookupEnd - navigation.domainLookupStart,
          timestamp: Date.now(),
        });

        // TCP connection time
        this.recordMetric({
          name: 'tcp-connection',
          value: navigation.connectEnd - navigation.connectStart,
          timestamp: Date.now(),
        });

        // Time to First Byte
        this.recordMetric({
          name: 'ttfb',
          value: navigation.responseStart - navigation.requestStart,
          timestamp: Date.now(),
        });

        // DOM Content Loaded
        this.recordMetric({
          name: 'dom-content-loaded',
          value: navigation.domContentLoadedEventEnd - navigation.navigationStart,
          timestamp: Date.now(),
        });

        // Page Load Complete
        this.recordMetric({
          name: 'page-load-complete',
          value: navigation.loadEventEnd - navigation.navigationStart,
          timestamp: Date.now(),
        });
      }
    }
  }

  private trackResourceTiming() {
    if ('performance' in window && 'getEntriesByType' in performance) {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      
      resources.forEach((resource) => {
        // Track slow resources (> 1 second)
        if (resource.duration > 1000) {
          this.recordMetric({
            name: 'slow-resource',
            value: resource.duration,
            timestamp: Date.now(),
            url: resource.name,
          });
        }

        // Track large resources (> 1MB)
        if (resource.transferSize > 1024 * 1024) {
          this.recordMetric({
            name: 'large-resource',
            value: resource.transferSize,
            timestamp: Date.now(),
            url: resource.name,
          });
        }
      });
    }
  }

  private setupWebVitals() {
    // This would typically use the web-vitals library
    // For now, we'll implement basic versions
    
    // First Contentful Paint
    if ('PerformanceObserver' in window) {
      try {
        const fcpObserver = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry) => {
            if (entry.name === 'first-contentful-paint') {
              this.recordMetric({
                name: 'fcp',
                value: entry.startTime,
                timestamp: Date.now(),
              });
            }
          });
        });
        fcpObserver.observe({ entryTypes: ['paint'] });
        this.observers.push(fcpObserver);
      } catch (error) {
        console.warn('FCP observer not supported:', error);
      }
    }
  }

  recordMetric(metric: PerformanceMetric) {
    this.metrics.push({
      ...metric,
      userAgent: navigator.userAgent,
      connectionType: (navigator as any).connection?.effectiveType || 'unknown',
    });

    // Send to analytics if metric is significant
    if (this.isSignificantMetric(metric)) {
      this.sendToAnalytics(metric);
    }

    // Keep only last 100 metrics to prevent memory leaks
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }
  }

  private isSignificantMetric(metric: PerformanceMetric): boolean {
    const thresholds = {
      'long-task': 50, // Tasks longer than 50ms
      'layout-shift': 0.1, // CLS score > 0.1
      'ttfb': 600, // TTFB > 600ms
      'fcp': 1800, // FCP > 1.8s
      'page-load-complete': 3000, // Page load > 3s
      'slow-resource': 2000, // Resources > 2s
      'large-resource': 2 * 1024 * 1024, // Resources > 2MB
    };

    return metric.value > (thresholds[metric.name as keyof typeof thresholds] || 0);
  }

  private async sendToAnalytics(metric: PerformanceMetric) {
    try {
      await fetch('/api/analytics/performance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(metric),
      });
    } catch (error) {
      console.warn('Failed to send performance metric:', error);
    }
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  getMetricsByName(name: string): PerformanceMetric[] {
    return this.metrics.filter(metric => metric.name === name);
  }

  getAverageMetric(name: string): number {
    const metrics = this.getMetricsByName(name);
    if (metrics.length === 0) return 0;
    
    const sum = metrics.reduce((acc, metric) => acc + metric.value, 0);
    return sum / metrics.length;
  }

  cleanup() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.metrics = [];
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();

// Performance measurement utilities
export function measureFunction<T extends (...args: any[]) => any>(
  fn: T,
  name: string
): T {
  return ((...args: Parameters<T>) => {
    const start = performance.now();
    const result = fn(...args);
    const end = performance.now();
    
    performanceMonitor.recordMetric({
      name: `function-${name}`,
      value: end - start,
      timestamp: Date.now(),
    });
    
    return result;
  }) as T;
}

export async function measureAsyncFunction<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  name: string,
  ...args: Parameters<T>
): Promise<ReturnType<T>> {
  const start = performance.now();
  try {
    const result = await fn(...args);
    const end = performance.now();
    
    performanceMonitor.recordMetric({
      name: `async-function-${name}`,
      value: end - start,
      timestamp: Date.now(),
    });
    
    return result;
  } catch (error) {
    const end = performance.now();
    
    performanceMonitor.recordMetric({
      name: `async-function-error-${name}`,
      value: end - start,
      timestamp: Date.now(),
    });
    
    throw error;
  }
}

// React component performance measurement
export function withPerformanceTracking<P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) {
  return function PerformanceTrackedComponent(props: P) {
    const renderStart = performance.now();
    
    React.useEffect(() => {
      const renderEnd = performance.now();
      performanceMonitor.recordMetric({
        name: `component-render-${componentName}`,
        value: renderEnd - renderStart,
        timestamp: Date.now(),
      });
    });

    return React.createElement(Component, props);
  };
}

// Bundle size tracking
export function trackBundleSize() {
  if (typeof window !== 'undefined' && 'performance' in window) {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    
    let totalJSSize = 0;
    let totalCSSSize = 0;
    
    resources.forEach((resource) => {
      if (resource.name.includes('.js')) {
        totalJSSize += resource.transferSize || 0;
      } else if (resource.name.includes('.css')) {
        totalCSSSize += resource.transferSize || 0;
      }
    });

    performanceMonitor.recordMetric({
      name: 'bundle-js-size',
      value: totalJSSize,
      timestamp: Date.now(),
    });

    performanceMonitor.recordMetric({
      name: 'bundle-css-size',
      value: totalCSSSize,
      timestamp: Date.now(),
    });
  }
}

// Memory usage tracking
export function trackMemoryUsage() {
  if (typeof window !== 'undefined' && 'performance' in window && 'memory' in performance) {
    const memory = (performance as any).memory;
    
    performanceMonitor.recordMetric({
      name: 'memory-used',
      value: memory.usedJSHeapSize,
      timestamp: Date.now(),
    });

    performanceMonitor.recordMetric({
      name: 'memory-total',
      value: memory.totalJSHeapSize,
      timestamp: Date.now(),
    });

    performanceMonitor.recordMetric({
      name: 'memory-limit',
      value: memory.jsHeapSizeLimit,
      timestamp: Date.now(),
    });
  }
}

// Performance budget checker
export interface PerformanceBudget {
  fcp: number; // First Contentful Paint (ms)
  lcp: number; // Largest Contentful Paint (ms)
  cls: number; // Cumulative Layout Shift
  fid: number; // First Input Delay (ms)
  ttfb: number; // Time to First Byte (ms)
  bundleSize: number; // Total bundle size (bytes)
}

export const defaultPerformanceBudget: PerformanceBudget = {
  fcp: 1800,
  lcp: 2500,
  cls: 0.1,
  fid: 100,
  ttfb: 600,
  bundleSize: 500 * 1024, // 500KB
};

export function checkPerformanceBudget(budget: PerformanceBudget = defaultPerformanceBudget) {
  const violations: string[] = [];
  
  // Check FCP
  const fcpMetrics = performanceMonitor.getMetricsByName('fcp');
  if (fcpMetrics.length > 0) {
    const avgFCP = performanceMonitor.getAverageMetric('fcp');
    if (avgFCP > budget.fcp) {
      violations.push(`FCP: ${avgFCP.toFixed(0)}ms > ${budget.fcp}ms`);
    }
  }

  // Check TTFB
  const ttfbMetrics = performanceMonitor.getMetricsByName('ttfb');
  if (ttfbMetrics.length > 0) {
    const avgTTFB = performanceMonitor.getAverageMetric('ttfb');
    if (avgTTFB > budget.ttfb) {
      violations.push(`TTFB: ${avgTTFB.toFixed(0)}ms > ${budget.ttfb}ms`);
    }
  }

  // Check bundle size
  const bundleSizeMetrics = performanceMonitor.getMetricsByName('bundle-js-size');
  if (bundleSizeMetrics.length > 0) {
    const latestBundleSize = bundleSizeMetrics[bundleSizeMetrics.length - 1].value;
    if (latestBundleSize > budget.bundleSize) {
      violations.push(`Bundle size: ${(latestBundleSize / 1024).toFixed(0)}KB > ${(budget.bundleSize / 1024).toFixed(0)}KB`);
    }
  }

  return {
    passed: violations.length === 0,
    violations,
  };
}