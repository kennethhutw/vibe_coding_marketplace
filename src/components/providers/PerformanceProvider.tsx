'use client';

import { useEffect } from 'react';
import { useCriticalPreload, useIntelligentPreload } from '@/hooks/usePreload';
import { performanceMonitor } from '@/lib/performance';

export function PerformanceProvider({ children }: { children: React.ReactNode }) {
  // Initialize critical resource preloading
  useCriticalPreload();
  
  // Initialize intelligent preloading
  useIntelligentPreload();

  useEffect(() => {
    // Initialize performance monitoring
    if (typeof window !== 'undefined') {
      // Track initial page load performance
      const trackPageLoad = () => {
        if (document.readyState === 'complete') {
          // Track bundle size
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
            name: 'initial-js-bundle-size',
            value: totalJSSize,
            timestamp: Date.now(),
          });

          performanceMonitor.recordMetric({
            name: 'initial-css-bundle-size',
            value: totalCSSSize,
            timestamp: Date.now(),
          });

          // Track navigation timing
          const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          if (navigation) {
            performanceMonitor.recordMetric({
              name: 'initial-page-load',
              value: navigation.loadEventEnd - navigation.navigationStart,
              timestamp: Date.now(),
            });
          }
        }
      };

      if (document.readyState === 'complete') {
        trackPageLoad();
      } else {
        window.addEventListener('load', trackPageLoad);
      }

      // Track route changes (for SPA navigation)
      const trackRouteChange = () => {
        performanceMonitor.recordMetric({
          name: 'route-change',
          value: performance.now(),
          timestamp: Date.now(),
          url: window.location.pathname,
        });
      };

      // Listen for popstate events (back/forward navigation)
      window.addEventListener('popstate', trackRouteChange);

      // Track visibility changes
      const handleVisibilityChange = () => {
        if (document.hidden) {
          performanceMonitor.recordMetric({
            name: 'page-hidden',
            value: performance.now(),
            timestamp: Date.now(),
          });
        } else {
          performanceMonitor.recordMetric({
            name: 'page-visible',
            value: performance.now(),
            timestamp: Date.now(),
          });
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);

      // Track user interactions
      const trackInteraction = (type: string) => {
        return () => {
          performanceMonitor.recordMetric({
            name: `user-${type}`,
            value: performance.now(),
            timestamp: Date.now(),
          });
        };
      };

      // Track first user interaction
      let hasInteracted = false;
      const trackFirstInteraction = () => {
        if (!hasInteracted) {
          hasInteracted = true;
          performanceMonitor.recordMetric({
            name: 'first-user-interaction',
            value: performance.now(),
            timestamp: Date.now(),
          });
        }
      };

      ['click', 'keydown', 'touchstart'].forEach(eventType => {
        document.addEventListener(eventType, trackFirstInteraction, { once: true });
      });

      // Cleanup function
      return () => {
        window.removeEventListener('load', trackPageLoad);
        window.removeEventListener('popstate', trackRouteChange);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        performanceMonitor.cleanup();
      };
    }
  }, []);

  // Track React errors
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      performanceMonitor.recordMetric({
        name: 'javascript-error',
        value: 1,
        timestamp: Date.now(),
        url: event.filename,
      });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      performanceMonitor.recordMetric({
        name: 'unhandled-promise-rejection',
        value: 1,
        timestamp: Date.now(),
      });
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  return <>{children}</>;
}