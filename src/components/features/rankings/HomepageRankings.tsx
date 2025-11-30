'use client'

import { RankingSection } from './RankingSection'
import { useHomepageRankings } from '@/hooks/useRankingUpdates'
import { useTranslations } from 'next-intl';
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

interface HomepageRankingsProps {
  translations: {
    reloadButton: string;
    popularAppsTitle: string;
    newestAppsTitle: string;
    topCreatorsTitle: string;
    updateTime: string;
    cachedData: string;
    staleData: string;
    manualRefresh: string;
    updating: string;
  };
}

export function HomepageRankings({ translations }: HomepageRankingsProps) {
  const { data: rankings, loading, error, refresh, isStale, fromCache } = useHomepageRankings()
 const t = useTranslations('HomepageRankings');
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <button 
          onClick={refresh}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          {translations.reloadButton}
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
          title={ translations.popularAppsTitle}
          items={(rankings as HomepageRankingsData)?.popularApps?.items || []}
          viewAllUrl={ '/apps?sort=popular'}
          more={t('more')}
          type="app"
          icon="trophy"
          showScore={false}
          loading={loading}
        />

        {/* 最新應用程式 */}
        <RankingSection
          title={ translations.newestAppsTitle}
          items={(rankings as HomepageRankingsData)?.newestApps?.items || []}
          viewAllUrl={  '/apps?sort=newest'}
          more={t('more')}
          type="app"
          icon="clock"
          showScore={false}
          loading={loading}
        />

        {/* 最受歡迎創作者 */}
        <RankingSection
          title={ translations.topCreatorsTitle}
          items={(rankings as HomepageRankingsData)?.topCreators?.items || []}
          viewAllUrl={'/creators'}
          more={t('more')}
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
            {translations.updateTime}
          </span>
          {fromCache && (
            <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full">
              {translations.cachedData}
            </span>
          )}
          {isStale && (
            <span className="px-2 py-1 bg-yellow-100 text-yellow-600 rounded-full">
              {translations.staleData}
            </span>
          )}
          <button
            onClick={refresh}
            className="px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
            disabled={loading}
          >
            {loading ? translations.updating : translations.manualRefresh}
          </button>
        </div>
      )}
    </div>
  )
}