'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Star, Download, Eye, Heart, TrendingUp } from 'lucide-react'
import { AppDetailLink, CreatorProfileLink } from '@/components/common/AppLink'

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

interface RankingCardProps {
  item: RankingItem
  type: 'app' | 'creator'
  showScore?: boolean
  compact?: boolean
}

export function RankingCard({ item, type, showScore = false, compact = false }: RankingCardProps) {
  if (type === 'creator') {
    return (
      <CreatorProfileLink 
        username={item.creator?.username || item._id}
        className="block p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200"
      >
        <div className="flex items-center space-x-3">
          {/* 排名 */}
          <div className="flex-shrink-0">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
              ${item.rank <= 3 
                ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' 
                : 'bg-gray-100 text-gray-600'
              }
            `}>
              {item.rank}
            </div>
          </div>

          {/* 創作者頭像 */}
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
              {item.creator?.avatar ? (
                <Image
                  src={item.creator.avatar}
                  alt={item.creator.displayName}
                  width={40}
                  height={40}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                  {item.creator?.displayName?.charAt(0) || item.title.charAt(0)}
                </div>
              )}
            </div>
          </div>

          {/* 創作者資訊 */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">
              {item.creator?.displayName || item.title}
            </h3>
            <p className="text-sm text-gray-500 truncate">
              @{item.creator?.username}
            </p>
            
            {/* 統計資訊 */}
            <div className="flex items-center space-x-4 mt-1">
              {item.stats?.rating && (
                <div className="flex items-center space-x-1">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  <span className="text-xs text-gray-600">{item.stats.rating.toFixed(1)}</span>
                </div>
              )}
              {showScore && item.creatorScore && (
                <div className="flex items-center space-x-1">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  <span className="text-xs text-gray-600">{item.creatorScore.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CreatorProfileLink>
    )
  }

  // App 排行卡片
  return (
    <AppDetailLink 
      appId={item._id}
      className="block p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-start space-x-3">
        {/* 排名 */}
        <div className="flex-shrink-0">
          <div className={`
            w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
            ${item.rank <= 3 
              ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' 
              : 'bg-gray-100 text-gray-600'
            }
          `}>
            {item.rank}
          </div>
        </div>

        {/* 應用程式圖標 */}
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden">
            {item.media?.logo ? (
              <Image
                src={item.media.logo}
                alt={item.title}
                width={48}
                height={48}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                {item.title.charAt(0)}
              </div>
            )}
          </div>
        </div>

        {/* 應用程式資訊 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">
                {item.title}
              </h3>
              <p className="text-sm text-gray-500 truncate">
                by {item.creator?.displayName || item.creator?.username}
              </p>
              
              {!compact && item.description && (
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                  {item.description}
                </p>
              )}
            </div>

            {/* 價格標籤 */}
            {item.pricing && (
              <div className="flex-shrink-0 ml-2">
                <span className={`
                  px-2 py-1 text-xs font-medium rounded-full
                  ${item.pricing.type === 'free' 
                    ? 'bg-green-100 text-green-800' 
                    : item.pricing.type === 'paid'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-purple-100 text-purple-800'
                  }
                `}>
                  {item.pricing.type === 'free' 
                    ? '免費' 
                    : item.pricing.type === 'paid'
                    ? `$${item.pricing.price}`
                    : '免費增值'
                  }
                </span>
              </div>
            )}
          </div>
          
          {/* 統計資訊 */}
          <div className="flex items-center space-x-4 mt-2">
            {item.stats?.rating && (
              <div className="flex items-center space-x-1">
                <Star className="w-3 h-3 text-yellow-400 fill-current" />
                <span className="text-xs text-gray-600">{item.stats.rating.toFixed(1)}</span>
              </div>
            )}
            {item.stats?.downloads && (
              <div className="flex items-center space-x-1">
                <Download className="w-3 h-3 text-blue-500" />
                <span className="text-xs text-gray-600">
                  {item.stats.downloads >= 1000 
                    ? `${(item.stats.downloads / 1000).toFixed(1)}k` 
                    : item.stats.downloads
                  }
                </span>
              </div>
            )}
            {showScore && item.popularityScore && (
              <div className="flex items-center space-x-1">
                <TrendingUp className="w-3 h-3 text-green-500" />
                <span className="text-xs text-gray-600">{item.popularityScore.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppDetailLink>
  )
}