import { NextRequest } from 'next/server'
import { withErrorHandler, createSuccessResponse } from '@/lib/api-handler'
import { rankingCache, CACHE_KEYS } from '@/lib/ranking-cache'
import { refreshAllRankings } from '@/lib/ranking-updater'

/**
 * GET /api/rankings/test - 測試排行榜系統
 */
export const GET = withErrorHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const action = searchParams.get('action')

  switch (action) {
    case 'refresh':
      // 手動刷新所有排行榜
      await refreshAllRankings()
      return createSuccessResponse({
        message: '排行榜已刷新',
        timestamp: new Date().toISOString()
      })

    case 'cache-stats':
      // 獲取快取統計
      const stats = rankingCache.getStats()
      return createSuccessResponse({
        cacheStats: stats,
        timestamp: new Date().toISOString()
      })

    case 'clear-cache':
      // 清除所有快取
      rankingCache.clear()
      return createSuccessResponse({
        message: '快取已清除',
        timestamp: new Date().toISOString()
      })

    default:
      return createSuccessResponse({
        message: '排行榜系統測試端點',
        availableActions: [
          'refresh - 刷新所有排行榜',
          'cache-stats - 獲取快取統計',
          'clear-cache - 清除所有快取'
        ],
        usage: '/api/rankings/test?action=refresh'
      })
  }
})