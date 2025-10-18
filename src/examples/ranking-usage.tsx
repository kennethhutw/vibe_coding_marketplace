/**
 * 排行榜系統使用範例
 * 展示如何在不同場景下使用排行榜功能
 */

'use client'

import { useState } from 'react'
import { HomepageRankings } from '@/components/features/rankings/HomepageRankings'
import { RankingSection } from '@/components/features/rankings/RankingSection'
import { 
  useHomepageRankings, 
  usePopularApps, 
  useNewestApps, 
  useTopCreators,
  useTrendingApps 
} from '@/hooks/useRankingUpdates'

/**
 * 範例1: 首頁排行榜展示
 */
export function HomepageRankingExample() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">首頁排行榜</h1>
      <HomepageRankings />
    </div>
  )
}

/**
 * 範例2: 自定義排行榜組件
 */
export function CustomRankingExample() {
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const { data: popularApps, loading, error, refresh } = usePopularApps(10, selectedCategory)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">熱門應用程式</h1>
        
        {/* 類別篩選器 */}
        <select 
          value={selectedCategory} 
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg"
        >
          <option value="">所有類別</option>
          <option value="工具">工具</option>
          <option value="遊戲">遊戲</option>
          <option value="教育">教育</option>
          <option value="商業">商業</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-600">{error}</p>
          <button 
            onClick={refresh}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            重試
          </button>
        </div>
      )}

      <RankingSection
        title="熱門應用程式"
        items={popularApps || []}
        viewAllUrl="/apps?sort=popular"
        type="app"
        icon="trophy"
        showScore={true}
        loading={loading}
      />
    </div>
  )
}

/**
 * 範例3: 多個排行榜並排顯示
 */
export function MultipleRankingsExample() {
  const { data: popularApps, loading: popularLoading } = usePopularApps(5)
  const { data: newestApps, loading: newestLoading } = useNewestApps(5)
  const { data: trendingApps, loading: trendingLoading } = useTrendingApps(5)
  const { data: topCreators, loading: creatorsLoading } = useTopCreators(5)

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">排行榜總覽</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 熱門應用程式 */}
        <RankingSection
          title="🏆 熱門應用程式"
          items={popularApps || []}
          viewAllUrl="/apps?sort=popular"
          type="app"
          icon="trophy"
          loading={popularLoading}
        />

        {/* 最新應用程式 */}
        <RankingSection
          title="🆕 最新應用程式"
          items={newestApps || []}
          viewAllUrl="/apps?sort=newest"
          type="app"
          icon="clock"
          loading={newestLoading}
        />

        {/* 趨勢應用程式 */}
        <RankingSection
          title="📈 趨勢應用程式"
          items={trendingApps || []}
          viewAllUrl="/apps?sort=trending"
          type="app"
          icon="trending"
          showScore={true}
          loading={trendingLoading}
        />

        {/* 頂級創作者 */}
        <RankingSection
          title="⭐ 頂級創作者"
          items={topCreators || []}
          viewAllUrl="/creators"
          type="creator"
          icon="star"
          showScore={true}
          loading={creatorsLoading}
        />
      </div>
    </div>
  )
}

/**
 * 範例4: 排行榜管理面板
 */
export function RankingAdminExample() {
  const [refreshing, setRefreshing] = useState(false)
  const [cacheStats, setCacheStats] = useState<any>(null)

  const handleRefreshRankings = async () => {
    setRefreshing(true)
    try {
      const response = await fetch('/api/rankings/test?action=refresh')
      const result = await response.json()
      
      if (result.success) {
        alert('排行榜已刷新')
      } else {
        alert('刷新失敗: ' + result.error?.message)
      }
    } catch (error) {
      alert('刷新失敗: ' + error)
    } finally {
      setRefreshing(false)
    }
  }

  const handleGetCacheStats = async () => {
    try {
      const response = await fetch('/api/rankings/test?action=cache-stats')
      const result = await response.json()
      
      if (result.success) {
        setCacheStats(result.data.cacheStats)
      }
    } catch (error) {
      alert('獲取快取統計失敗: ' + error)
    }
  }

  const handleClearCache = async () => {
    if (!confirm('確定要清除所有快取嗎？')) return
    
    try {
      const response = await fetch('/api/rankings/test?action=clear-cache')
      const result = await response.json()
      
      if (result.success) {
        alert('快取已清除')
        setCacheStats(null)
      }
    } catch (error) {
      alert('清除快取失敗: ' + error)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">排行榜管理</h1>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold mb-4">系統控制</h2>
        
        <div className="space-y-4">
          <button
            onClick={handleRefreshRankings}
            disabled={refreshing}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {refreshing ? '刷新中...' : '手動刷新排行榜'}
          </button>
          
          <button
            onClick={handleGetCacheStats}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            獲取快取統計
          </button>
          
          <button
            onClick={handleClearCache}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            清除所有快取
          </button>
        </div>

        {cacheStats && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">快取統計</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>總條目數: {cacheStats.totalEntries}</div>
              <div>有效條目數: {cacheStats.validEntries}</div>
              <div>過期條目數: {cacheStats.expiredEntries}</div>
              <div>訂閱者數: {cacheStats.subscribers}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * 主要範例組件
 */
export default function RankingExamples() {
  const [activeExample, setActiveExample] = useState('homepage')

  const examples = [
    { id: 'homepage', name: '首頁排行榜', component: HomepageRankingExample },
    { id: 'custom', name: '自定義排行榜', component: CustomRankingExample },
    { id: 'multiple', name: '多個排行榜', component: MultipleRankingsExample },
    { id: 'admin', name: '管理面板', component: RankingAdminExample }
  ]

  const ActiveComponent = examples.find(ex => ex.id === activeExample)?.component || HomepageRankingExample

  return (
    <div>
      {/* 導航選單 */}
      <nav className="bg-gray-100 border-b border-gray-200 px-4 py-3">
        <div className="container mx-auto">
          <div className="flex space-x-4">
            {examples.map(example => (
              <button
                key={example.id}
                onClick={() => setActiveExample(example.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeExample === example.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {example.name}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* 範例內容 */}
      <ActiveComponent />
    </div>
  )
}