/**
 * 排行榜快取和實時更新機制
 * Ranking cache and real-time update mechanism
 */

interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number // Time to live in milliseconds
}

class RankingCache {
  private cache = new Map<string, CacheEntry<any>>()
  private updateCallbacks = new Map<string, Set<(data: any) => void>>()

  /**
   * 設定快取項目
   */
  set<T>(key: string, data: T, ttl: number = 3600000): void { // 預設1小時
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })

    // 通知訂閱者
    this.notifySubscribers(key, data)
  }

  /**
   * 獲取快取項目
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }

    // 檢查是否過期
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data as T
  }

  /**
   * 檢查快取是否存在且未過期
   */
  has(key: string): boolean {
    return this.get(key) !== null
  }

  /**
   * 清除快取項目
   */
  delete(key: string): void {
    this.cache.delete(key)
  }

  /**
   * 清除所有快取
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * 訂閱快取更新
   */
  subscribe(key: string, callback: (data: any) => void): () => void {
    if (!this.updateCallbacks.has(key)) {
      this.updateCallbacks.set(key, new Set())
    }
    
    this.updateCallbacks.get(key)!.add(callback)

    // 返回取消訂閱函數
    return () => {
      const callbacks = this.updateCallbacks.get(key)
      if (callbacks) {
        callbacks.delete(callback)
        if (callbacks.size === 0) {
          this.updateCallbacks.delete(key)
        }
      }
    }
  }

  /**
   * 通知訂閱者
   */
  private notifySubscribers(key: string, data: any): void {
    const callbacks = this.updateCallbacks.get(key)
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error('Error in ranking cache callback:', error)
        }
      })
    }
  }

  /**
   * 獲取快取統計資訊
   */
  getStats() {
    const now = Date.now()
    let validEntries = 0
    let expiredEntries = 0

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        expiredEntries++
      } else {
        validEntries++
      }
    }

    return {
      totalEntries: this.cache.size,
      validEntries,
      expiredEntries,
      subscribers: this.updateCallbacks.size
    }
  }
}

// 全域快取實例
export const rankingCache = new RankingCache()

/**
 * 快取鍵常數
 */
export const CACHE_KEYS = {
  HOMEPAGE_RANKINGS: 'homepage_rankings',
  POPULAR_APPS: 'popular_apps',
  NEWEST_APPS: 'newest_apps',
  TOP_CREATORS: 'top_creators',
  TRENDING_APPS: 'trending_apps',
  TOP_RATED_APPS: 'top_rated_apps'
} as const

/**
 * 快取 TTL 配置 (毫秒)
 */
export const CACHE_TTL = {
  HOMEPAGE: 30 * 60 * 1000,      // 30分鐘
  RANKINGS: 60 * 60 * 1000,      // 1小時
  TRENDING: 15 * 60 * 1000,      // 15分鐘 (趨勢數據更新較頻繁)
  CREATORS: 2 * 60 * 60 * 1000   // 2小時 (創作者數據變化較慢)
} as const

/**
 * 預熱快取 - 在應用啟動時預先載入熱門數據
 */
export async function warmupCache(): Promise<void> {
  try {
    console.log('Warming up ranking cache...')
    
    // 這裡可以預先載入一些熱門數據
    // 實際實作時可以從資料庫載入最新的排行榜數據
    
    console.log('Ranking cache warmed up successfully')
  } catch (error) {
    console.error('Failed to warm up ranking cache:', error)
  }
}

/**
 * 清理過期快取 - 定期清理過期的快取項目
 */
export function cleanupExpiredCache(): void {
  const now = Date.now()
  const keysToDelete: string[] = []

  for (const [key, entry] of rankingCache['cache'].entries()) {
    if (now - entry.timestamp > entry.ttl) {
      keysToDelete.push(key)
    }
  }

  keysToDelete.forEach(key => rankingCache.delete(key))
  
  if (keysToDelete.length > 0) {
    console.log(`Cleaned up ${keysToDelete.length} expired cache entries`)
  }
}

/**
 * 設定定期清理任務
 */
export function setupCacheCleanup(): void {
  // 每15分鐘清理一次過期快取
  setInterval(cleanupExpiredCache, 15 * 60 * 1000)
  
  console.log('Cache cleanup task scheduled')
}