'use client'

import { useEffect, useState, useCallback } from 'react'

interface RankingItem {
  rank: number
  _id: string
  title: string
  description?: string
  creator?: {
    username: string
    displayName: string
    avatar?: string
  }
  stats?: {
    rating: number
    downloads: number
    views: number
    favorites: number
  }
  media?: {
    logo: string
  }
  pricing?: {
    type: 'free' | 'paid' | 'freemium'
    price?: number
  }
  popularityScore?: number
  creatorScore?: number
  trendScore?: number
}

interface UseRankingUpdatesOptions {
  type: 'homepage' | 'popular' | 'newest' | 'creators' | 'trending'
  autoRefresh?: boolean
  refreshInterval?: number // 毫秒
  limit?: number
  category?: string
}

interface RankingState {
  data: RankingItem[] | null
  loading: boolean
  error: string | null
  lastUpdated: Date | null
  fromCache: boolean
}

export function useRankingUpdates(options: UseRankingUpdatesOptions) {
  const {
    type,
    autoRefresh = true,
    refreshInterval = 5 * 60 * 1000, // 預設5分鐘
    limit,
    category
  } = options

  const [state, setState] = useState<RankingState>({
    data: null,
    loading: true,
    error: null,
    lastUpdated: null,
    fromCache: false
  })

  // 構建API URL
  const buildApiUrl = useCallback(() => {
    if (type === 'homepage') {
      return '/api/rankings/homepage'
    }

    const params = new URLSearchParams()
    params.set('type', type)
    if (limit) params.set('limit', limit.toString())
    if (category) params.set('category', category)

    return `/api/rankings?${params.toString()}`
  }, [type, limit, category])

  // 獲取排行榜數據
  const fetchRankings = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))

      const url = buildApiUrl()
      const response = await fetch(url)
      const result = await response.json()

      if (result.success) {
        const data = type === 'homepage' 
          ? result.data.rankings 
          : result.data.items

        setState({
          data,
          loading: false,
          error: null,
          lastUpdated: new Date(),
          fromCache: result.data.fromCache || false
        })
      } else {
        setState(prev => ({
          ...prev,
          loading: false,
          error: result.error?.message || '獲取排行榜數據失敗'
        }))
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: '網路錯誤，請稍後再試'
      }))
      console.error('Failed to fetch rankings:', error)
    }
  }, [buildApiUrl, type])

  // 手動刷新
  const refresh = useCallback(() => {
    fetchRankings()
  }, [fetchRankings])

  // 初始載入
  useEffect(() => {
    fetchRankings()
  }, [fetchRankings])

  // 自動刷新
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      fetchRankings()
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval, fetchRankings])

  // 頁面可見性變化時刷新
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && autoRefresh) {
        // 頁面重新可見時，如果數據超過1分鐘沒更新就刷新
        if (state.lastUpdated && Date.now() - state.lastUpdated.getTime() > 60000) {
          fetchRankings()
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [autoRefresh, state.lastUpdated, fetchRankings])

  return {
    ...state,
    refresh,
    isStale: state.lastUpdated ? Date.now() - state.lastUpdated.getTime() > refreshInterval : false
  }
}

// 首頁排行榜專用hook
export function useHomepageRankings(autoRefresh = true) {
  return useRankingUpdates({
    type: 'homepage',
    autoRefresh,
    refreshInterval: 30 * 60 * 1000 // 30分鐘刷新一次
  })
}

// 熱門應用程式排行榜hook
export function usePopularApps(limit = 10, category?: string) {
  return useRankingUpdates({
    type: 'popular',
    limit,
    category,
    refreshInterval: 60 * 60 * 1000 // 1小時刷新一次
  })
}

// 最新應用程式排行榜hook
export function useNewestApps(limit = 10, category?: string) {
  return useRankingUpdates({
    type: 'newest',
    limit,
    category,
    refreshInterval: 15 * 60 * 1000 // 15分鐘刷新一次
  })
}

// 創作者排行榜hook
export function useTopCreators(limit = 10) {
  return useRankingUpdates({
    type: 'creators',
    limit,
    refreshInterval: 2 * 60 * 60 * 1000 // 2小時刷新一次
  })
}

// 趨勢應用程式排行榜hook
export function useTrendingApps(limit = 10, category?: string) {
  return useRankingUpdates({
    type: 'trending',
    limit,
    category,
    refreshInterval: 10 * 60 * 1000 // 10分鐘刷新一次
  })
}