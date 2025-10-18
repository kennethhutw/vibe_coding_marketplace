'use client';

import { Suspense, lazy, ComponentType } from 'react';
import { useLazyComponent } from '@/hooks/useLazyLoad';

interface LazyComponentProps {
  fallback?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

// Generic lazy loading wrapper
export function LazyWrapper<T extends ComponentType<any>>({
  importFn,
  fallback = <div className="animate-pulse bg-gray-200 rounded h-32" />,
  ...props
}: {
  importFn: () => Promise<{ default: T }>;
  fallback?: React.ReactNode;
} & React.ComponentProps<T>) {
  const LazyComponent = lazy(importFn);

  return (
    <Suspense fallback={fallback}>
      <LazyComponent {...props} />
    </Suspense>
  );
}

// Intersection observer based lazy loading
export function IntersectionLazyComponent<T extends ComponentType<any>>({
  importFn,
  fallback = <div className="animate-pulse bg-gray-200 rounded h-32" />,
  threshold = 0.1,
  rootMargin = '50px',
  ...props
}: {
  importFn: () => Promise<{ default: T }>;
  fallback?: React.ReactNode;
  threshold?: number;
  rootMargin?: string;
} & React.ComponentProps<T>) {
  const { ref, Component, isLoading, hasError } = useLazyComponent(importFn, {
    threshold,
    rootMargin,
  });

  if (hasError) {
    return (
      <div className="p-4 text-center text-red-500">
        Failed to load component
      </div>
    );
  }

  if (!Component) {
    return (
      <div ref={ref}>
        {isLoading ? (
          <div className="animate-pulse bg-gray-200 rounded h-32" />
        ) : (
          fallback
        )}
      </div>
    );
  }

  return <Component {...props} />;
}

// Preloaded lazy components for common features
export const LazyAppGrid = lazy(() => import('@/components/features/apps/AppGrid'));
export const LazyAuctionCard = lazy(() => import('@/components/features/auctions/AuctionCard'));
export const LazyCreatorCard = lazy(() => import('@/components/features/creators/CreatorCard'));
export const LazyRankingList = lazy(() => import('@/components/features/rankings/RankingList'));
export const LazyInvestmentForm = lazy(() => import('@/components/features/investments/InvestmentForm'));
export const LazyBidForm = lazy(() => import('@/components/features/auctions/BidForm'));
export const LazyReviewForm = lazy(() => import('@/components/features/reviews/ReviewForm'));
export const LazyAnalyticsDashboard = lazy(() => import('@/components/features/analytics/AnalyticsDashboard'));

// Loading skeletons for different component types
export const AppGridSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="animate-pulse">
        <div className="bg-gray-200 rounded-lg h-48 mb-4" />
        <div className="bg-gray-200 rounded h-4 mb-2" />
        <div className="bg-gray-200 rounded h-4 w-3/4" />
      </div>
    ))}
  </div>
);

export const AuctionCardSkeleton = () => (
  <div className="animate-pulse border rounded-lg p-6">
    <div className="bg-gray-200 rounded-lg h-32 mb-4" />
    <div className="bg-gray-200 rounded h-6 mb-2" />
    <div className="bg-gray-200 rounded h-4 mb-4" />
    <div className="flex justify-between">
      <div className="bg-gray-200 rounded h-4 w-20" />
      <div className="bg-gray-200 rounded h-4 w-16" />
    </div>
  </div>
);

export const CreatorCardSkeleton = () => (
  <div className="animate-pulse border rounded-lg p-6">
    <div className="flex items-center mb-4">
      <div className="bg-gray-200 rounded-full h-12 w-12 mr-4" />
      <div>
        <div className="bg-gray-200 rounded h-4 w-24 mb-2" />
        <div className="bg-gray-200 rounded h-3 w-16" />
      </div>
    </div>
    <div className="bg-gray-200 rounded h-3 mb-2" />
    <div className="bg-gray-200 rounded h-3 w-3/4" />
  </div>
);

export const RankingListSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="animate-pulse flex items-center p-4 border rounded-lg">
        <div className="bg-gray-200 rounded h-6 w-6 mr-4" />
        <div className="bg-gray-200 rounded-lg h-12 w-12 mr-4" />
        <div className="flex-1">
          <div className="bg-gray-200 rounded h-4 mb-2" />
          <div className="bg-gray-200 rounded h-3 w-2/3" />
        </div>
        <div className="bg-gray-200 rounded h-4 w-16" />
      </div>
    ))}
  </div>
);

// Wrapper components with appropriate skeletons
export function LazyAppGridWithSkeleton(props: any) {
  return (
    <Suspense fallback={<AppGridSkeleton />}>
      <LazyAppGrid {...props} />
    </Suspense>
  );
}

export function LazyAuctionCardWithSkeleton(props: any) {
  return (
    <Suspense fallback={<AuctionCardSkeleton />}>
      <LazyAuctionCard {...props} />
    </Suspense>
  );
}

export function LazyCreatorCardWithSkeleton(props: any) {
  return (
    <Suspense fallback={<CreatorCardSkeleton />}>
      <LazyCreatorCard {...props} />
    </Suspense>
  );
}

export function LazyRankingListWithSkeleton(props: any) {
  return (
    <Suspense fallback={<RankingListSkeleton />}>
      <LazyRankingList {...props} />
    </Suspense>
  );
}

// Dynamic import utilities
export const dynamicImports = {
  // Feature components
  AppGrid: () => import('@/components/features/apps/AppGrid'),
  AuctionCard: () => import('@/components/features/auctions/AuctionCard'),
  CreatorCard: () => import('@/components/features/creators/CreatorCard'),
  RankingList: () => import('@/components/features/rankings/RankingList'),
  InvestmentForm: () => import('@/components/features/investments/InvestmentForm'),
  BidForm: () => import('@/components/features/auctions/BidForm'),
  ReviewForm: () => import('@/components/features/reviews/ReviewForm'),
  
  // Admin components
  AdminDashboard: () => import('@/components/features/admin/AdminDashboard'),
  ContentModeration: () => import('@/components/features/admin/ContentModeration'),
  UserManagement: () => import('@/components/features/admin/UserManagement'),
  
  // Analytics components
  AnalyticsDashboard: () => import('@/components/features/analytics/AnalyticsDashboard'),
  PerformanceMetrics: () => import('@/components/features/analytics/PerformanceMetrics'),
  
  // Payment components
  PaymentForm: () => import('@/components/payments/PaymentForm'),
  StripeCheckout: () => import('@/components/payments/StripeCheckout'),
  
  // Complex UI components
  RichTextEditor: () => import('@/components/ui/RichTextEditor'),
  ImageUploader: () => import('@/components/ui/ImageUploader'),
  DataTable: () => import('@/components/ui/DataTable'),
  Chart: () => import('@/components/ui/Chart'),
};