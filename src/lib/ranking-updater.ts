/**
 * 排行榜實時更新服務
 * Real-time ranking update service
 */

import { rankingCache, CACHE_KEYS, CACHE_TTL } from './ranking-cache'
import connectDB from './db'
import { App, User } from '@/models'
import { 
  calculatePopularityScore, 
  calculateCreatorScore,
  type AppRankingData,
  type CreatorRankingData
} from './ranking-algorithm'

/**
 * 更新事件類型
 */
export enum UpdateEventType {
  APP_CREATED = 'app_created',
  APP_UPDATED = 'app_updated',
  APP_STATS_CHANGED = 'app_stats_changed',
  USER_STATS_CHANGED = 'user_stats_changed',
  REVIEW_ADDED = 'review_added',
  DOWNLOAD_RECORDED = 'download_recorded'
}

/**
 * 更新事件介面
 */
export interface UpdateEvent {
  type: UpdateEventType
  entityId: string
  entityType: 'app' | 'user' | 'review'
  timestamp: Date
  metadata?: Record<string, any>
}

class RankingUpdater {
  private updateQueue: UpdateEvent[] = []
  private isProcessing = false
  private batchSize = 10
  private batchTimeout = 5000 // 5秒

  constructor() {
    this.startBatchProcessor()
  }

  /**
   * 添加更新事件到佇列
   */
  addUpdateEvent(event: UpdateEvent): void {
    this.updateQueue.push(event)
    
    // 如果佇列達到批次大小，立即處理
    if (this.updateQueue.length >= this.batchSize) {
      this.processBatch()
    }
  }

  /**
   * 開始批次處理器
   */
  private startBatchProcessor(): void {
    setInterval(() => {
      if (this.updateQueue.length > 0 && !this.isProcessing) {
        this.processBatch()
      }
    }, this.batchTimeout)
  }

  /**
   * 處理批次更新
   */
  private async processBatch(): Promise<void> {
    if (this.isProcessing || this.updateQueue.length === 0) {
      return
    }

    this.isProcessing = true
    const batch = this.updateQueue.splice(0, this.batchSize)

    try {
      await this.processUpdateBatch(batch)
    } catch (error) {
      console.error('Error processing ranking update batch:', error)
    } finally {
      this.isProcessing = false
    }
  }

  /**
   * 處理更新批次
   */
  private async processUpdateBatch(events: UpdateEvent[]): Promise<void> {
    const affectedApps = new Set<string>()
    const affectedUsers = new Set<string>()

    // 分析受影響的實體
    for (const event of events) {
      switch (event.type) {
        case UpdateEventType.APP_CREATED:
        case UpdateEventType.APP_UPDATED:
        case UpdateEventType.APP_STATS_CHANGED:
          affectedApps.add(event.entityId)
          break
        case UpdateEventType.USER_STATS_CHANGED:
          affectedUsers.add(event.entityId)
          break
        case UpdateEventType.REVIEW_ADDED:
          if (event.metadata?.appId) {
            affectedApps.add(event.metadata.appId)
          }
          break
        case UpdateEventType.DOWNLOAD_RECORDED:
          if (event.metadata?.appId) {
            affectedApps.add(event.metadata.appId)
          }
          break
      }
    }

    // 更新相關的排行榜快取
    const updatePromises: Promise<void>[] = []

    if (affectedApps.size > 0) {
      updatePromises.push(this.updateAppRankings())
    }

    if (affectedUsers.size > 0) {
      updatePromises.push(this.updateCreatorRankings())
    }

    await Promise.all(updatePromises)

    console.log(`Processed ${events.length} ranking update events`)
  }

  /**
   * 更新應用程式相關排行榜
   */
  private async updateAppRankings(): Promise<void> {
    try {
      await connectDB()

      // 更新熱門應用程式排行榜
      await this.updatePopularApps()
      
      // 更新最新應用程式排行榜
      await this.updateNewestApps()
      
      // 更新趨勢應用程式排行榜
      await this.updateTrendingApps()
      
      // 更新首頁排行榜
      await this.updateHomepageRankings()

    } catch (error) {
      console.error('Error updating app rankings:', error)
    }
  }

  /**
   * 更新創作者排行榜
   */
  private async updateCreatorRankings(): Promise<void> {
    try {
      await connectDB()

      const creators = await User.find({ 
        role: { $in: ['creator', 'admin'] },
        'stats.appsCreated': { $gt: 0 }
      }).lean() as CreatorRankingData[]

      const rankedCreators = creators
        .map(creator => ({
          ...creator,
          creatorScore: calculateCreatorScore(creator)
        }))
        .sort((a, b) => b.creatorScore - a.creatorScore)
        .slice(0, 50) // 快取前50名

      const formattedCreators = rankedCreators.map((creator, index) => ({
        rank: index + 1,
        _id: creator._id,
        username: creator.username,
        displayName: creator.displayName,
        avatar: creator.avatar,
        stats: creator.stats,
        creatorScore: creator.creatorScore
      }))

      rankingCache.set(CACHE_KEYS.TOP_CREATORS, formattedCreators, CACHE_TTL.CREATORS)

    } catch (error) {
      console.error('Error updating creator rankings:', error)
    }
  }

  /**
   * 更新熱門應用程式排行榜
   */
  private async updatePopularApps(): Promise<void> {
    const apps = await App.find({ status: 'published' })
      .populate('creator', 'username displayName avatar stats')
      .lean() as AppRankingData[]

    const rankedApps = apps
      .map(app => ({
        ...app,
        popularityScore: calculatePopularityScore(app)
      }))
      .sort((a, b) => b.popularityScore - a.popularityScore)
      .slice(0, 50)

    const formattedApps = rankedApps.map((app, index) => ({
      rank: index + 1,
      _id: app._id,
      title: app.title,
      description: app.description,
      creator: app.creator,
      stats: app.stats,
      popularityScore: app.popularityScore,
      category: app.category,
      media: app.media,
      pricing: app.pricing
    }))

    rankingCache.set(CACHE_KEYS.POPULAR_APPS, formattedApps, CACHE_TTL.RANKINGS)
  }

  /**
   * 更新最新應用程式排行榜
   */
  private async updateNewestApps(): Promise<void> {
    const apps = await App.find({ status: 'published' })
      .populate('creator', 'username displayName avatar stats')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()

    const formattedApps = apps.map((app, index) => ({
      rank: index + 1,
      _id: app._id,
      title: app.title,
      description: app.description,
      creator: app.creator,
      stats: app.stats,
      category: app.category,
      media: app.media,
      pricing: app.pricing,
      createdAt: app.createdAt
    }))

    rankingCache.set(CACHE_KEYS.NEWEST_APPS, formattedApps, CACHE_TTL.RANKINGS)
  }

  /**
   * 更新趨勢應用程式排行榜
   */
  private async updateTrendingApps(): Promise<void> {
    const recentDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    
    const apps = await App.find({ 
      status: 'published',
      $or: [
        { createdAt: { $gte: recentDate } },
        { updatedAt: { $gte: recentDate } }
      ]
    })
    .populate('creator', 'username displayName avatar stats')
    .lean() as AppRankingData[]

    const trendingApps = apps
      .map(app => {
        const daysSinceUpdate = (Date.now() - new Date(app.updatedAt).getTime()) / (1000 * 60 * 60 * 24)
        const recencyBonus = Math.max(0, 1 - daysSinceUpdate / 7)
        
        const trendScore = (
          app.stats.downloads * 0.001 +
          app.stats.views * 0.0001 +
          app.stats.favorites * 0.01 +
          app.stats.rating * 0.2
        ) * (1 + recencyBonus)

        return {
          ...app,
          trendScore
        }
      })
      .sort((a, b) => b.trendScore - a.trendScore)
      .slice(0, 50)

    const formattedApps = trendingApps.map((app, index) => ({
      rank: index + 1,
      _id: app._id,
      title: app.title,
      description: app.description,
      creator: app.creator,
      stats: app.stats,
      trendScore: Math.round(app.trendScore * 100) / 100,
      category: app.category,
      media: app.media,
      pricing: app.pricing
    }))

    rankingCache.set(CACHE_KEYS.TRENDING_APPS, formattedApps, CACHE_TTL.TRENDING)
  }

  /**
   * 更新首頁排行榜
   */
  private async updateHomepageRankings(): Promise<void> {
    const [popularApps, newestApps, topCreators] = await Promise.all([
      this.getTopRankedApps(CACHE_KEYS.POPULAR_APPS, 5),
      this.getTopRankedApps(CACHE_KEYS.NEWEST_APPS, 5),
      this.getTopRankedCreators(5)
    ])

    const homepageData = {
      popularApps: {
        title: '最熱門應用程式',
        items: popularApps,
        viewAllUrl: '/apps?sort=popular'
      },
      newestApps: {
        title: '最新應用程式',
        items: newestApps,
        viewAllUrl: '/apps?sort=newest'
      },
      topCreators: {
        title: '最受歡迎創作者',
        items: topCreators,
        viewAllUrl: '/creators'
      },
      newAuctions: {
        title: '新上架拍賣',
        items: [],
        viewAllUrl: '/auctions?status=new'
      },
      successfulAuctions: {
        title: '拍賣成功',
        items: [],
        viewAllUrl: '/auctions?status=completed'
      }
    }

    rankingCache.set(CACHE_KEYS.HOMEPAGE_RANKINGS, homepageData, CACHE_TTL.HOMEPAGE)
  }

  /**
   * 獲取排名前N的應用程式
   */
  private async getTopRankedApps(cacheKey: string, limit: number): Promise<any[]> {
    const cached = rankingCache.get(cacheKey)
    if (cached && Array.isArray(cached)) {
      return cached.slice(0, limit)
    }
    return []
  }

  /**
   * 獲取排名前N的創作者
   */
  private async getTopRankedCreators(limit: number): Promise<any[]> {
    const cached = rankingCache.get(CACHE_KEYS.TOP_CREATORS)
    if (cached && Array.isArray(cached)) {
      return cached.slice(0, limit)
    }
    return []
  }
}

// 全域更新器實例
export const rankingUpdater = new RankingUpdater()

/**
 * 觸發排行榜更新的便利函數
 */
export function triggerRankingUpdate(event: Omit<UpdateEvent, 'timestamp'>): void {
  rankingUpdater.addUpdateEvent({
    ...event,
    timestamp: new Date()
  })
}

/**
 * 手動刷新所有排行榜
 */
export async function refreshAllRankings(): Promise<void> {
  try {
    const updater = new RankingUpdater()
    await Promise.all([
      updater['updateAppRankings'](),
      updater['updateCreatorRankings']()
    ])
    console.log('All rankings refreshed successfully')
  } catch (error) {
    console.error('Error refreshing rankings:', error)
    throw error
  }
}