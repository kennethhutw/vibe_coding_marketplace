'use client'

import Link from 'next/link'
import { ChevronRight, Trophy, Clock, Star, TrendingUp } from 'lucide-react'
import { RankingCard } from './RankingCard'
import { AppLink } from '@/components/common/AppLink'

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

interface RankingSectionProps {
  title: string
  items: RankingItem[]
  viewAllUrl: string
  type: 'app' | 'creator'
  icon?: 'trophy' | 'clock' | 'star' | 'trending'
  showScore?: boolean
  loading?: boolean
}

const iconMap = {
  trophy: Trophy,
  clock: Clock,
  star: Star,
  trending: TrendingUp
}

export function RankingSection({ 
  title, 
  items, 
  viewAllUrl, 
  type, 
  icon = 'trophy',
  showScore = false,
  loading = false 
}: RankingSectionProps) {
  const IconComponent = iconMap[icon]

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 bg-gray-200 rounded animate-pulse" />
            <div className="w-32 h-6 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="w-20 h-4 bg-gray-200 rounded animate-pulse" />
        </div>
        
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg animate-pulse">
              <div className="w-8 h-8 bg-gray-200 rounded-full" />
              <div className="w-12 h-12 bg-gray-200 rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="w-3/4 h-4 bg-gray-200 rounded" />
                <div className="w-1/2 h-3 bg-gray-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* 標題區域 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <IconComponent className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        </div>
        
        <AppLink 
          href={viewAllUrl}
          variant="link"
          className="flex items-center space-x-1 text-sm font-medium"
        >
          <span>查看更多</span>
          <ChevronRight className="w-4 h-4" />
        </AppLink>
      </div>

      {/* 排行榜列表 */}
      <div className="space-y-3">
        {items.length > 0 ? (
          items.map((item) => (
            <RankingCard
              key={item._id}
              item={item}
              type={type}
              showScore={showScore}
              compact={true}
            />
          ))
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <IconComponent className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">暫無數據</p>
          </div>
        )}
      </div>

      {/* 底部統計 */}
      {items.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>顯示前 {items.length} 名</span>
            <span>更新於 {new Date().toLocaleTimeString('zh-TW', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}</span>
          </div>
        </div>
      )}
    </div>
  )
}