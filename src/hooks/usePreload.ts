'use client';

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface PreloadOptions {
  delay?: number;
  condition?: boolean;
}

export function usePreload() {
  const router = useRouter();

  const preloadRoute = useCallback((href: string, options: PreloadOptions = {}) => {
    const { delay = 0, condition = true } = options;

    if (!condition) return;

    const preload = () => {
      router.prefetch(href);
    };

    if (delay > 0) {
      setTimeout(preload, delay);
    } else {
      preload();
    }
  }, [router]);

  const preloadOnHover = useCallback((href: string) => {
    return {
      onMouseEnter: () => preloadRoute(href),
      onFocus: () => preloadRoute(href),
    };
  }, [preloadRoute]);

  const preloadOnVisible = useCallback((href: string, element: HTMLElement | null) => {
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          preloadRoute(href);
          observer.unobserve(element);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(element);

    return () => observer.unobserve(element);
  }, [preloadRoute]);

  return {
    preloadRoute,
    preloadOnHover,
    preloadOnVisible,
  };
}

// Hook for preloading critical data
export function useDataPreload() {
  const preloadApps = useCallback(async () => {
    try {
      // Preload popular apps
      await fetch('/api/apps?limit=10&sort=popular');
      
      // Preload latest apps
      await fetch('/api/apps?limit=10&sort=latest');
    } catch (error) {
      console.error('Failed to preload apps:', error);
    }
  }, []);

  const preloadAuctions = useCallback(async () => {
    try {
      // Preload active auctions
      await fetch('/api/auctions?status=active&limit=10');
    } catch (error) {
      console.error('Failed to preload auctions:', error);
    }
  }, []);

  const preloadRankings = useCallback(async () => {
    try {
      // Preload rankings data
      await Promise.all([
        fetch('/api/rankings/apps'),
        fetch('/api/rankings/creators'),
      ]);
    } catch (error) {
      console.error('Failed to preload rankings:', error);
    }
  }, []);

  const preloadUserData = useCallback(async (userId: string) => {
    try {
      await Promise.all([
        fetch(`/api/users/${userId}`),
        fetch(`/api/users/${userId}/apps`),
        fetch(`/api/users/${userId}/auctions`),
      ]);
    } catch (error) {
      console.error('Failed to preload user data:', error);
    }
  }, []);

  return {
    preloadApps,
    preloadAuctions,
    preloadRankings,
    preloadUserData,
  };
}

// Hook for critical resource preloading
export function useCriticalPreload() {
  useEffect(() => {
    // Preload critical fonts
    const preloadFont = (href: string) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'font';
      link.type = 'font/woff2';
      link.crossOrigin = 'anonymous';
      link.href = href;
      document.head.appendChild(link);
    };

    // Preload critical images
    const preloadImage = (src: string) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = src;
      document.head.appendChild(link);
    };

    // Preload critical CSS
    const preloadCSS = (href: string) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = href;
      document.head.appendChild(link);
    };

    // Preload critical resources
    preloadImage('/images/logo.svg');
    preloadImage('/images/hero-bg.jpg');
    
    // Preload Inter font variations
    preloadFont('/fonts/inter-var.woff2');

  }, []);
}

// Hook for intelligent preloading based on user behavior
export function useIntelligentPreload() {
  const { preloadRoute } = usePreload();
  const { preloadApps, preloadAuctions } = useDataPreload();

  useEffect(() => {
    // Preload based on current page
    const currentPath = window.location.pathname;

    if (currentPath === '/') {
      // On homepage, preload apps and auctions
      setTimeout(() => {
        preloadApps();
        preloadAuctions();
      }, 1000);
      
      // Preload likely next pages
      setTimeout(() => {
        preloadRoute('/apps');
        preloadRoute('/auctions');
      }, 2000);
    }

    if (currentPath.startsWith('/apps')) {
      // On apps page, preload auctions
      setTimeout(() => {
        preloadAuctions();
        preloadRoute('/auctions');
      }, 1500);
    }

    if (currentPath.startsWith('/auctions')) {
      // On auctions page, preload apps
      setTimeout(() => {
        preloadApps();
        preloadRoute('/apps');
      }, 1500);
    }
  }, [preloadRoute, preloadApps, preloadAuctions]);

  // Track user interactions for smarter preloading
  useEffect(() => {
    let hoverTimer: NodeJS.Timeout;

    const handleMouseMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a[href]') as HTMLAnchorElement;
      
      if (link && link.href) {
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(() => {
          const href = new URL(link.href).pathname;
          preloadRoute(href);
        }, 100);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(hoverTimer);
    };
  }, [preloadRoute]);
}