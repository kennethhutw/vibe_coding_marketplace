'use client'

import { RankingSection } from './RankingSection'
import { useHomepageRankings } from '@/hooks/useRankingUpdates'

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

interface RankingData {
  title: string
  items: RankingItem[]
  viewAllUrl: string
}

interface HomepageRankingsData {
  popularApps: RankingData
  newestApps: RankingData
  topCreators: RankingData
  newAuctions: RankingData
  successfulAuctions: RankingData
}

export function HomepageRankings() {
  const { data: rankings, loading, error, refresh, isStale, fromCache } = useHomepageRankings()

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <button 
          onClick={refresh}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          重新載入
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* 主要排行榜區域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* 最熱門應用程式 */}
        <RankingSection
          title={(rankings as HomepageRankingsData)?.popularApps?.title || '最熱門應用程式'}
          items={(rankings as HomepageRankingsData)?.popularApps?.items || []}
          viewAllUrl={(rankings as HomepageRankingsData)?.popularApps?.viewAllUrl || '/apps?sort=popular'}
          type="app"
          icon="trophy"
          showScore={false}
          loading={loading}
        />

        {/* 最新應用程式 */}
        <RankingSection
          title={(rankings as HomepageRankingsData)?.newestApps?.title || '最新應用程式'}
          items={(rankings as HomepageRankingsData)?.newestApps?.items || []}
          viewAllUrl={(rankings as HomepageRankingsData)?.newestApps?.viewAllUrl || '/apps?sort=newest'}
          type="app"
          icon="clock"
          showScore={false}
          loading={loading}
        />

        {/* 最受歡迎創作者 */}
        <RankingSection
          title={(rankings as HomepageRankingsData)?.topCreators?.title || '最受歡迎創作者'}
          items={(rankings as HomepageRankingsData)?.topCreators?.items || []}
          viewAllUrl={(rankings as HomepageRankingsData)?.topCreators?.viewAllUrl || '/creators'}
          type="creator"
          icon="star"
          showScore={false}
          loading={loading}
        />
      </div>

      {/* 拍賣相關排行榜 (當拍賣系統實作完成後顯示) */}
      {((rankings as HomepageRankingsData)?.newAuctions?.items?.length || (rankings as HomepageRankingsData)?.successfulAuctions?.items?.length) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 新上架拍賣 */}
          {(rankings as HomepageRankingsData)?.newAuctions?.items?.length > 0 && (
            <RankingSection
              title={(rankings as HomepageRankingsData).newAuctions.title}
              items={(rankings as HomepageRankingsData).newAuctions.items}
              viewAllUrl={(rankings as HomepageRankingsData).newAuctions.viewAllUrl}
              type="app"
              icon="trending"
              showScore={false}
              loading={loading}
            />
          )}

          {/* 拍賣成功 */}
          {(rankings as HomepageRankingsData)?.successfulAuctions?.items?.length > 0 && (
            <RankingSection
              title={(rankings as HomepageRankingsData).successfulAuctions.title}
              items={(rankings as HomepageRankingsData).successfulAuctions.items}
              viewAllUrl={(rankings as HomepageRankingsData).successfulAuctions.viewAllUrl}
              type="app"
              icon="trophy"
              showScore={false}
              loading={loading}
            />
          )}
        </div>
      )}

      {/* 更新時間和狀態 */}
      {rankings && (
        <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
          <span>
            排行榜每30分鐘更新一次
          </span>
          {fromCache && (
            <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full">
              快取數據
            </span>
          )}
          {isStale && (
            <span className="px-2 py-1 bg-yellow-100 text-yellow-600 rounded-full">
              數據可能過時
            </span>
          )}
          <button
            onClick={refresh}
            className="px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
            disabled={loading}
          >
            {loading ? '更新中...' : '手動刷新'}
          </button>
        </div>
      )}
    </div>
  )
}