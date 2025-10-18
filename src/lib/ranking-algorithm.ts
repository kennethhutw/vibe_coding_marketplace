/**
 * 智能排名算法和計算邏輯
 * Intelligent ranking algorithm and calculation logic
 */

export interface RankingWeights {
  downloads: number
  rating: number
  reviewCount: number
  views: number
  favorites: number
  recency: number
  creatorReputation: number
}

export interface AppRankingData {
  _id: string
  title: string
  stats: {
    downloads: number
    rating: number
    reviewCount: number
    views: number
    favorites: number
  }
  createdAt: Date
  updatedAt: Date
  creator: {
    _id: string
    username: string
    displayName: string
    stats: {
      rating: number
      appsCreated: number
      totalDownloads: number
    }
  }
}

export interface CreatorRankingData {
  _id: string
  username: string
  displayName: string
  avatar?: string
  stats: {
    rating: number
    appsCreated: number
    totalDownloads: number
    reviewCount: number
  }
  createdAt: Date
}

// 預設權重配置
export const DEFAULT_RANKING_WEIGHTS: RankingWeights = {
  downloads: 0.3,      // 下載量權重
  rating: 0.25,        // 評分權重
  reviewCount: 0.15,   // 評論數量權重
  views: 0.1,          // 瀏覽量權重
  favorites: 0.1,      // 收藏數權重
  recency: 0.05,       // 時間新鮮度權重
  creatorReputation: 0.05 // 創作者聲譽權重
}

/**
 * 計算應用程式的熱門度分數
 * Calculate popularity score for an app
 */
export function calculatePopularityScore(
  app: AppRankingData,
  weights: RankingWeights = DEFAULT_RANKING_WEIGHTS
): number {
  const { stats, createdAt, updatedAt, creator } = app

  // 正規化各項指標 (0-1 範圍)
  const normalizedDownloads = Math.min(stats.downloads / 10000, 1) // 假設 10k 下載為滿分
  const normalizedRating = stats.rating / 5 // 5星制
  const normalizedReviewCount = Math.min(stats.reviewCount / 100, 1) // 假設 100 評論為滿分
  const normalizedViews = Math.min(stats.views / 50000, 1) // 假設 50k 瀏覽為滿分
  const normalizedFavorites = Math.min(stats.favorites / 1000, 1) // 假設 1k 收藏為滿分

  // 計算時間新鮮度 (越新越高分，最近30天內為滿分)
  const daysSinceUpdate = (Date.now() - new Date(updatedAt).getTime()) / (1000 * 60 * 60 * 24)
  const recencyScore = Math.max(0, 1 - daysSinceUpdate / 30)

  // 創作者聲譽分數
  const creatorScore = Math.min(creator.stats.rating / 5 * 0.7 + 
                               Math.min(creator.stats.appsCreated / 10, 1) * 0.3, 1)

  // 計算加權總分
  const totalScore = 
    normalizedDownloads * weights.downloads +
    normalizedRating * weights.rating +
    normalizedReviewCount * weights.reviewCount +
    normalizedViews * weights.views +
    normalizedFavorites * weights.favorites +
    recencyScore * weights.recency +
    creatorScore * weights.creatorReputation

  return Math.round(totalScore * 100) / 100 // 保留兩位小數
}

/**
 * 計算創作者的聲譽分數
 * Calculate creator reputation score
 */
export function calculateCreatorScore(creator: CreatorRankingData): number {
  const { stats, createdAt } = creator

  // 正規化各項指標
  const normalizedRating = stats.rating / 5
  const normalizedAppsCount = Math.min(stats.appsCreated / 20, 1) // 假設 20 個應用為滿分
  const normalizedDownloads = Math.min(stats.totalDownloads / 100000, 1) // 假設 100k 總下載為滿分
  const normalizedReviews = Math.min(stats.reviewCount / 500, 1) // 假設 500 評論為滿分

  // 計算經驗值 (註冊時間越久分數越高，最多2年為滿分)
  const daysSinceJoined = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)
  const experienceScore = Math.min(daysSinceJoined / 730, 1) // 730天 = 2年

  // 加權計算總分
  const totalScore = 
    normalizedRating * 0.4 +           // 評分權重最高
    normalizedAppsCount * 0.25 +       // 作品數量
    normalizedDownloads * 0.2 +        // 總下載量
    normalizedReviews * 0.1 +          // 評論數
    experienceScore * 0.05             // 經驗值

  return Math.round(totalScore * 100) / 100
}

/**
 * 計算趨勢分數 (基於最近的增長率)
 * Calculate trend score based on recent growth
 */
export function calculateTrendScore(
  currentStats: { downloads: number; views: number; favorites: number },
  previousStats: { downloads: number; views: number; favorites: number }
): number {
  const downloadGrowth = previousStats.downloads > 0 
    ? (currentStats.downloads - previousStats.downloads) / previousStats.downloads 
    : currentStats.downloads > 0 ? 1 : 0

  const viewGrowth = previousStats.views > 0 
    ? (currentStats.views - previousStats.views) / previousStats.views 
    : currentStats.views > 0 ? 1 : 0

  const favoriteGrowth = previousStats.favorites > 0 
    ? (currentStats.favorites - previousStats.favorites) / previousStats.favorites 
    : currentStats.favorites > 0 ? 1 : 0

  // 加權平均增長率
  const trendScore = downloadGrowth * 0.5 + viewGrowth * 0.3 + favoriteGrowth * 0.2

  // 限制在 -1 到 1 之間
  return Math.max(-1, Math.min(1, trendScore))
}

/**
 * 排名類型枚舉
 */
export enum RankingType {
  POPULAR = 'popular',      // 最熱門
  NEWEST = 'newest',        // 最新
  TOP_RATED = 'top_rated',  // 最高評分
  TRENDING = 'trending',    // 趨勢上升
  CREATORS = 'creators'     // 創作者排名
}

/**
 * 排名配置
 */
export interface RankingConfig {
  type: RankingType
  limit: number
  timeframe?: 'day' | 'week' | 'month' | 'all'
  category?: string
  weights?: Partial<RankingWeights>
}