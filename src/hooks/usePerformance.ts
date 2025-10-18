'use client';

import { useEffect, useCallback, useState } from 'react';
import { performanceMonitor, PerformanceMetric, trackMemoryUsage, trackBundleSize } from '@/lib/performance';

export function usePerformanceMonitoring() {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);

  useEffect(() => {
    // Initial metrics collection
    const initialMetrics = performanceMonitor.getMetrics();
    setMetrics(initialMetrics);

    // Set up periodic updates
    const interval = setInterval(() => {
      const currentMetrics = performanceMonitor.getMetrics();
      setMetrics(currentMetrics);
    }, 5000); // Update every 5 seconds

    // Track memory usage periodically
    const memoryInterval = setInterval(() => {
      trackMemoryUsage();
    }, 10000); // Every 10 seconds

    // Track bundle size once
    trackBundleSize();

    return () => {
      clearInterval(interval);
      clearInterval(memoryInterval);
    };
  }, []);

  const getMetricsByName = useCallback((name: string) => {
    return metrics.filter(metric => metric.name === name);
  }, [metrics]);

  const getAverageMetric = useCallback((name: string) => {
    const namedMetrics = getMetricsByName(name);
    if (namedMetrics.length === 0) return 0;
    
    const sum = namedMetrics.reduce((acc, metric) => acc + metric.value, 0);
    return sum / namedMetrics.length;
  }, [getMetricsByName]);

  const getLatestMetric = useCallback((name: string) => {
    const namedMetrics = getMetricsByName(name);
    return namedMetrics.length > 0 ? namedMetrics[namedMetrics.length - 1] : null;
  }, [getMetricsByName]);

  return {
    metrics,
    getMetricsByName,
    getAverageMetric,
    getLatestMetric,
  };
}

export function usePagePerformance() {
  const [pageMetrics, setPageMetrics] = useState({
    loadTime: 0,
    domContentLoaded: 0,
    firstContentfulPaint: 0,
    timeToFirstByte: 0,
  });

  useEffect(() => {
    const collectPageMetrics = () => {
      if (typeof window === 'undefined' || !('performance' in window)) return;

      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const paint = performance.getEntriesByType('paint');

      if (navigation) {
        const metrics = {
          loadTime: navigation.loadEventEnd - navigation.navigationStart,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.navigationStart,
          timeToFirstByte: navigation.responseStart - navigation.requestStart,
          firstContentfulPaint: 0,
        };

        // Find First Contentful Paint
        const fcp = paint.find(entry => entry.name === 'first-contentful-paint');
        if (fcp) {
          metrics.firstContentfulPaint = fcp.startTime;
        }

        setPageMetrics(metrics);
      }
    };

    // Collect metrics after page load
    if (document.readyState === 'complete') {
      collectPageMetrics();
    } else {
      window.addEventListener('load', collectPageMetrics);
      return () => window.removeEventListener('load', collectPageMetrics);
    }
  }, []);

  return pageMetrics;
}

export function useResourcePerformance() {
  const [resourceMetrics, setResourceMetrics] = useState({
    totalResources: 0,
    slowResources: 0,
    largeResources: 0,
    totalSize: 0,
    averageLoadTime: 0,
  });

  useEffect(() => {
    const analyzeResources = () => {
      if (typeof window === 'undefined' || !('performance' in window)) return;

      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      
      let totalSize = 0;
      let totalLoadTime = 0;
      let slowCount = 0;
      let largeCount = 0;

      resources.forEach((resource) => {
        totalSize += resource.transferSize || 0;
        totalLoadTime += resource.duration;

        if (resource.duration > 1000) slowCount++; // > 1 second
        if ((resource.transferSize || 0) > 1024 * 1024) largeCount++; // > 1MB
      });

      setResourceMetrics({
        totalResources: resources.length,
        slowResources: slowCount,
        largeResources: largeCount,
        totalSize,
        averageLoadTime: resources.length > 0 ? totalLoadTime / resources.length : 0,
      });
    };

    // Analyze resources after page load
    if (document.readyState === 'complete') {
      analyzeResources();
    } else {
      window.addEventListener('load', analyzeResources);
      return () => window.removeEventListener('load', analyzeResources);
    }
  }, []);

  return resourceMetrics;
}

export function useMemoryUsage() {
  const [memoryUsage, setMemoryUsage] = useState({
    used: 0,
    total: 0,
    limit: 0,
    percentage: 0,
  });

  useEffect(() => {
    const updateMemoryUsage = () => {
      if (typeof window === 'undefined' || !('performance' in window) || !('memory' in performance)) {
        return;
      }

      const memory = (performance as any).memory;
      const used = memory.usedJSHeapSize;
      const total = memory.totalJSHeapSize;
      const limit = memory.jsHeapSizeLimit;
      const percentage = (used / limit) * 100;

      setMemoryUsage({ used, total, limit, percentage });
    };

    // Update immediately
    updateMemoryUsage();

    // Update every 5 seconds
    const interval = setInterval(updateMemoryUsage, 5000);

    return () => clearInterval(interval);
  }, []);

  return memoryUsage;
}

export function usePerformanceAlerts() {
  const [alerts, setAlerts] = useState<string[]>([]);
  const { metrics } = usePerformanceMonitoring();

  useEffect(() => {
    const newAlerts: string[] = [];

    // Check for performance issues
    const longTasks = metrics.filter(m => m.name === 'long-task' && m.value > 100);
    if (longTasks.length > 0) {
      newAlerts.push(`${longTasks.length} long tasks detected (>100ms)`);
    }

    const layoutShifts = metrics.filter(m => m.name === 'layout-shift' && m.value > 0.1);
    if (layoutShifts.length > 0) {
      newAlerts.push(`${layoutShifts.length} significant layout shifts detected`);
    }

    const slowResources = metrics.filter(m => m.name === 'slow-resource');
    if (slowResources.length > 0) {
      newAlerts.push(`${slowResources.length} slow resources detected (>1s)`);
    }

    setAlerts(newAlerts);
  }, [metrics]);

  return alerts;
}

// Hook for tracking component render performance
export function useRenderPerformance(componentName: string) {
  const renderStart = performance.now();

  useEffect(() => {
    const renderEnd = performance.now();
    const renderTime = renderEnd - renderStart;

    performanceMonitor.recordMetric({
      name: `component-render-${componentName}`,
      value: renderTime,
      timestamp: Date.now(),
    });

    // Log slow renders (>16ms for 60fps)
    if (renderTime > 16) {
      console.warn(`Slow render detected for ${componentName}: ${renderTime.toFixed(2)}ms`);
    }
  });

  return renderStart;
}

// Hook for tracking API call performance
export function useAPIPerformance() {
  const trackAPICall = useCallback(async <T>(
    apiCall: () => Promise<T>,
    endpoint: string
  ): Promise<T> => {
    const start = performance.now();
    
    try {
      const result = await apiCall();
      const end = performance.now();
      const duration = end - start;

      performanceMonitor.recordMetric({
        name: `api-call-${endpoint}`,
        value: duration,
        timestamp: Date.now(),
        url: endpoint,
      });

      // Log slow API calls (>1s)
      if (duration > 1000) {
        console.warn(`Slow API call detected for ${endpoint}: ${duration.toFixed(2)}ms`);
      }

      return result;
    } catch (error) {
      const end = performance.now();
      const duration = end - start;

      performanceMonitor.recordMetric({
        name: `api-error-${endpoint}`,
        value: duration,
        timestamp: Date.now(),
        url: endpoint,
      });

      throw error;
    }
  }, []);

  return { trackAPICall };
}

// Hook for Core Web Vitals monitoring
export function useWebVitals() {
  const [webVitals, setWebVitals] = useState({
    fcp: 0,
    lcp: 0,
    cls: 0,
    fid: 0,
    ttfb: 0,
  });

  useEffect(() => {
    // This would typically use the web-vitals library
    // For now, we'll collect what we can from Performance API
    
    const collectVitals = () => {
      if (typeof window === 'undefined' || !('performance' in window)) return;

      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const paint = performance.getEntriesByType('paint');

      let fcp = 0;
      let ttfb = 0;

      // First Contentful Paint
      const fcpEntry = paint.find(entry => entry.name === 'first-contentful-paint');
      if (fcpEntry) {
        fcp = fcpEntry.startTime;
      }

      // Time to First Byte
      if (navigation) {
        ttfb = navigation.responseStart - navigation.requestStart;
      }

      setWebVitals(prev => ({
        ...prev,
        fcp,
        ttfb,
      }));
    };

    if (document.readyState === 'complete') {
      collectVitals();
    } else {
      window.addEventListener('load', collectVitals);
      return () => window.removeEventListener('load', collectVitals);
    }
  }, []);

  return webVitals;
}