'use client';

import React, { useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

interface TrackingData {
  action: string;
  page: string;
  appId?: string;
  auctionId?: string;
  metadata?: Record<string, any>;
}

export function useAnalytics() {
  const { data: session } = useSession();
  
  // Get user ID for analytics if available
  const userId = session?.user?.id;

  // 生成會話ID
  const getSessionId = useCallback(() => {
    let sessionId = sessionStorage.getItem('analytics_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
      sessionStorage.setItem('analytics_session_id', sessionId);
    }
    return sessionId;
  }, []);

  // 追蹤用戶行為
  const track = useCallback(async (data: TrackingData) => {
    try {
      const sessionId = getSessionId();

      await fetch('/api/analytics/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-session-id': sessionId,
          ...(userId && { 'x-user-id': userId }),
        },
        body: JSON.stringify({
          ...data,
          userId,
        }),
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }, [getSessionId, userId]);

  // 追蹤頁面瀏覽
  const trackPageView = useCallback((page: string, metadata?: Record<string, any>) => {
    track({
      action: 'page_view',
      page,
      metadata
    });
  }, [track]);

  // 追蹤應用程式瀏覽
  const trackAppView = useCallback((appId: string, appTitle?: string) => {
    track({
      action: 'view_app',
      page: `/apps/${appId}`,
      appId,
      metadata: { appTitle }
    });
  }, [track]);

  // 追蹤應用程式下載
  const trackAppDownload = useCallback((appId: string, appTitle?: string) => {
    track({
      action: 'download_app',
      page: `/apps/${appId}`,
      appId,
      metadata: { appTitle }
    });
  }, [track]);

  // 追蹤拍賣瀏覽
  const trackAuctionView = useCallback((auctionId: string, appId?: string) => {
    track({
      action: 'view_auction',
      page: `/auctions/${auctionId}`,
      auctionId,
      appId,
    });
  }, [track]);

  // 追蹤競標
  const trackBid = useCallback((auctionId: string, bidAmount: number, appId?: string) => {
    track({
      action: 'place_bid',
      page: `/auctions/${auctionId}`,
      auctionId,
      appId,
      metadata: { bidAmount }
    });
  }, [track]);

  // 追蹤投資
  const trackInvestment = useCallback((appId: string, amount: number, type: 'sponsorship' | 'investment') => {
    track({
      action: 'make_investment',
      page: `/apps/${appId}`,
      appId,
      metadata: { amount, type }
    });
  }, [track]);

  // 追蹤搜尋
  const trackSearch = useCallback((query: string, resultsCount: number, page: string = '/search') => {
    track({
      action: 'search',
      page,
      metadata: { query, resultsCount }
    });
  }, [track]);

  // 追蹤用戶註冊
  const trackRegistration = useCallback((method: 'email' | 'google' | 'github') => {
    track({
      action: 'user_registration',
      page: '/signup',
      metadata: { method }
    });
  }, [track]);

  // 追蹤用戶登入
  const trackLogin = useCallback((method: 'email' | 'google' | 'github') => {
    track({
      action: 'user_login',
      page: '/signin',
      metadata: { method }
    });
  }, [track]);

  // 追蹤評價
  const trackReview = useCallback((appId: string, rating: number) => {
    track({
      action: 'submit_review',
      page: `/apps/${appId}`,
      appId,
      metadata: { rating }
    });
  }, [track]);

  // 追蹤許願池互動
  const trackWishlistInteraction = useCallback((action: 'create' | 'vote' | 'propose', wishlistId: string) => {
    track({
      action: `wishlist_${action}`,
      page: `/wishlist/${wishlistId}`,
      metadata: { wishlistId }
    });
  }, [track]);

  // 追蹤創作者頁面瀏覽
  const trackCreatorView = useCallback((creatorId: string, creatorName?: string) => {
    track({
      action: 'view_creator',
      page: `/creators/${creatorId}`,
      metadata: { creatorId, creatorName }
    });
  }, [track]);

  // 追蹤社交分享
  const trackShare = useCallback((contentType: 'app' | 'auction' | 'creator', contentId: string, platform: string) => {
    track({
      action: 'share_content',
      page: window.location.pathname,
      metadata: { contentType, contentId, platform }
    });
  }, [track]);

  // 追蹤錯誤
  const trackError = useCallback((error: string, page: string, metadata?: Record<string, any>) => {
    track({
      action: 'error',
      page,
      metadata: { error, ...metadata }
    });
  }, [track]);

  // 自動追蹤頁面瀏覽（在組件掛載時）
  useEffect(() => {
    const currentPage = window.location.pathname;
    trackPageView(currentPage);
  }, [trackPageView]);

  return {
    track,
    trackPageView,
    trackAppView,
    trackAppDownload,
    trackAuctionView,
    trackBid,
    trackInvestment,
    trackSearch,
    trackRegistration,
    trackLogin,
    trackReview,
    trackWishlistInteraction,
    trackCreatorView,
    trackShare,
    trackError
  };
}

// 高階組件，用於自動追蹤頁面瀏覽
export function withAnalytics<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  pageName?: string
) {
  function AnalyticsWrapper(props: P) {
    const { trackPageView } = useAnalytics();

    useEffect(() => {
      if (pageName) {
        trackPageView(pageName);
      }
    }, [trackPageView]);

    return React.createElement(WrappedComponent, props);
  }

  // 設置顯示名稱以便於調試
  AnalyticsWrapper.displayName = `withAnalytics(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

  return AnalyticsWrapper;
}