'use client';

import { useEffect } from 'react';

interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
}

const PerformanceMonitor: React.FC = () => {
  useEffect(() => {
    // Only run in production and in browser
    if (process.env.NODE_ENV !== 'production' || typeof window === 'undefined') {
      return;
    }

    // Function to send metrics to analytics
    const sendToAnalytics = (metric: PerformanceMetric) => {
      // In a real app, you would send this to your analytics service
      console.log('Performance Metric:', metric);
      
      // Example: Send to Google Analytics
      if (typeof window.gtag !== 'undefined') {
        window.gtag('event', 'web_vitals', {
          event_category: 'Performance',
          event_label: metric.name,
          value: Math.round(metric.value),
          custom_map: {
            metric_rating: metric.rating
          }
        });
      }
    };

    // Function to get rating based on thresholds
    const getRating = (name: string, value: number): 'good' | 'needs-improvement' | 'poor' => {
      switch (name) {
        case 'LCP': // Largest Contentful Paint
          return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
        case 'FID': // First Input Delay
          return value <= 100 ? 'good' : value <= 300 ? 'needs-improvement' : 'poor';
        case 'CLS': // Cumulative Layout Shift
          return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
        case 'FCP': // First Contentful Paint
          return value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
        case 'TTFB': // Time to First Byte
          return value <= 800 ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor';
        default:
          return 'good';
      }
    };

    // Measure Core Web Vitals
    const measureWebVitals = () => {
      // Use the web-vitals library if available
      if (typeof window.webVitals !== 'undefined') {
        window.webVitals.getCLS(sendToAnalytics);
        window.webVitals.getFID(sendToAnalytics);
        window.webVitals.getFCP(sendToAnalytics);
        window.webVitals.getLCP(sendToAnalytics);
        window.webVitals.getTTFB(sendToAnalytics);
      } else {
        // Fallback to Performance Observer API
        if ('PerformanceObserver' in window) {
          // Largest Contentful Paint
          const lcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            if (lastEntry) {
              const metric: PerformanceMetric = {
                name: 'LCP',
                value: lastEntry.startTime,
                rating: getRating('LCP', lastEntry.startTime)
              };
              sendToAnalytics(metric);
            }
          });
          lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

          // First Input Delay
          const fidObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach((entry: any) => {
              const metric: PerformanceMetric = {
                name: 'FID',
                value: entry.processingStart - entry.startTime,
                rating: getRating('FID', entry.processingStart - entry.startTime)
              };
              sendToAnalytics(metric);
            });
          });
          fidObserver.observe({ entryTypes: ['first-input'] });

          // Cumulative Layout Shift
          let clsValue = 0;
          const clsObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach((entry: any) => {
              if (!entry.hadRecentInput) {
                clsValue += entry.value;
              }
            });
            
            const metric: PerformanceMetric = {
              name: 'CLS',
              value: clsValue,
              rating: getRating('CLS', clsValue)
            };
            sendToAnalytics(metric);
          });
          clsObserver.observe({ entryTypes: ['layout-shift'] });
        }
      }
    };

    // Measure page load performance
    const measurePageLoad = () => {
      if ('performance' in window && 'timing' in window.performance) {
        const timing = window.performance.timing;
        const navigation = window.performance.navigation;

        // Page Load Time
        const pageLoadTime = timing.loadEventEnd - timing.navigationStart;
        if (pageLoadTime > 0) {
          const metric: PerformanceMetric = {
            name: 'Page Load Time',
            value: pageLoadTime,
            rating: pageLoadTime <= 3000 ? 'good' : pageLoadTime <= 5000 ? 'needs-improvement' : 'poor'
          };
          sendToAnalytics(metric);
        }

        // Time to First Byte
        const ttfb = timing.responseStart - timing.navigationStart;
        if (ttfb > 0) {
          const metric: PerformanceMetric = {
            name: 'TTFB',
            value: ttfb,
            rating: getRating('TTFB', ttfb)
          };
          sendToAnalytics(metric);
        }

        // DOM Content Loaded
        const domContentLoaded = timing.domContentLoadedEventEnd - timing.navigationStart;
        if (domContentLoaded > 0) {
          const metric: PerformanceMetric = {
            name: 'DOM Content Loaded',
            value: domContentLoaded,
            rating: domContentLoaded <= 2000 ? 'good' : domContentLoaded <= 4000 ? 'needs-improvement' : 'poor'
          };
          sendToAnalytics(metric);
        }
      }
    };

    // Wait for page to load before measuring
    if (document.readyState === 'complete') {
      measureWebVitals();
      measurePageLoad();
    } else {
      window.addEventListener('load', () => {
        measureWebVitals();
        measurePageLoad();
      });
    }

    // Measure resource loading performance
    const measureResources = () => {
      if ('performance' in window && 'getEntriesByType' in window.performance) {
        const resources = window.performance.getEntriesByType('resource');
        
        // Group resources by type
        const resourceTypes: { [key: string]: number[] } = {};
        
        resources.forEach((resource: any) => {
          const type = resource.initiatorType || 'other';
          const duration = resource.responseEnd - resource.startTime;
          
          if (!resourceTypes[type]) {
            resourceTypes[type] = [];
          }
          resourceTypes[type].push(duration);
        });

        // Calculate averages and send metrics
        Object.entries(resourceTypes).forEach(([type, durations]) => {
          const average = durations.reduce((a, b) => a + b, 0) / durations.length;
          const metric: PerformanceMetric = {
            name: `${type} Load Time`,
            value: average,
            rating: average <= 1000 ? 'good' : average <= 2000 ? 'needs-improvement' : 'poor'
          };
          sendToAnalytics(metric);
        });
      }
    };

    // Measure resources after a delay to ensure all resources are loaded
    setTimeout(measureResources, 2000);

  }, []);

  return null; // This component doesn't render anything
};

// Extend Window interface for TypeScript
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    webVitals?: {
      getCLS: (callback: (metric: PerformanceMetric) => void) => void;
      getFID: (callback: (metric: PerformanceMetric) => void) => void;
      getFCP: (callback: (metric: PerformanceMetric) => void) => void;
      getLCP: (callback: (metric: PerformanceMetric) => void) => void;
      getTTFB: (callback: (metric: PerformanceMetric) => void) => void;
    };
  }
}

export { PerformanceMonitor };