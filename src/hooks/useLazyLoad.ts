'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface UseLazyLoadOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

export function useLazyLoad(options: UseLazyLoadOptions = {}) {
  const {
    threshold = 0.1,
    rootMargin = '50px',
    triggerOnce = true,
  } = options;

  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);
  const elementRef = useRef<HTMLElement>(null);

  const setRef = useCallback((element: HTMLElement | null) => {
    elementRef.current = element;
  }, []);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // If already triggered and triggerOnce is true, don't observe
    if (hasTriggered && triggerOnce) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible = entry.isIntersecting;
        setIsIntersecting(isVisible);
        
        if (isVisible && !hasTriggered) {
          setHasTriggered(true);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [threshold, rootMargin, triggerOnce, hasTriggered]);

  return {
    ref: setRef,
    isIntersecting: triggerOnce ? hasTriggered : isIntersecting,
    hasTriggered,
  };
}

export function useInfiniteScroll(
  callback: () => void,
  options: UseLazyLoadOptions = {}
) {
  const { ref, isIntersecting } = useLazyLoad({
    ...options,
    triggerOnce: false,
  });

  useEffect(() => {
    if (isIntersecting) {
      callback();
    }
  }, [isIntersecting, callback]);

  return ref;
}

// Hook for lazy loading images
export function useLazyImage(src: string, options: UseLazyLoadOptions = {}) {
  const [imageSrc, setImageSrc] = useState<string | undefined>(undefined);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const { ref, isIntersecting } = useLazyLoad(options);

  useEffect(() => {
    if (isIntersecting && !imageSrc && !hasError) {
      const img = new Image();
      
      img.onload = () => {
        setImageSrc(src);
        setIsLoaded(true);
      };
      
      img.onerror = () => {
        setHasError(true);
      };
      
      img.src = src;
    }
  }, [isIntersecting, src, imageSrc, hasError]);

  return {
    ref,
    src: imageSrc,
    isLoaded,
    hasError,
    isIntersecting,
  };
}

// Hook for lazy loading components
export function useLazyComponent<T>(
  importFn: () => Promise<{ default: T }>,
  options: UseLazyLoadOptions = {}
) {
  const [Component, setComponent] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const { ref, isIntersecting } = useLazyLoad(options);

  useEffect(() => {
    if (isIntersecting && !Component && !isLoading && !hasError) {
      setIsLoading(true);
      
      importFn()
        .then((module) => {
          setComponent(module.default);
          setIsLoading(false);
        })
        .catch((error) => {
          console.error('Failed to load component:', error);
          setHasError(true);
          setIsLoading(false);
        });
    }
  }, [isIntersecting, Component, isLoading, hasError, importFn]);

  return {
    ref,
    Component,
    isLoading,
    hasError,
    isIntersecting,
  };
}