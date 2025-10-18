'use client'

import { User } from '@/types'
import { Card, Badge } from '@/components/ui'
import { 
  Code, 
  Download, 
  Star, 
  MessageSquare, 
  DollarSign,
  TrendingUp,
  Award,
  Calendar
} from 'lucide-react'

interface CreatorStatsProps {
  creator: User
}

export default function CreatorStats({ creator }: CreatorStatsProps) {
  const { stats } = creator
  
  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`
    }
    return num.toString()
  }

  const formatEarnings = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const memberSince = new Date(creator.createdAt).getFullYear()
  const yearsActive = new Date().getFullYear() - memberSince

  return (
    <div className="space-y-6">
      {/* Main Stats Card */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          創作者統計
        </h3>
        
        <div className="space-y-4">
          {/* Apps Created */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <Code className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">
                  {stats.appsCreated}
                </div>
                <div className="text-sm text-gray-600">應用程式</div>
              </div>
            </div>
          </div>

          {/* Total Downloads */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                <Download className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">
                  {formatNumber(stats.totalDownloads)}
                </div>
                <div className="text-sm text-gray-600">總下載量</div>
              </div>
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                <Star className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">
                  {stats.rating > 0 ? stats.rating.toFixed(1) : '—'}
                </div>
                <div className="text-sm text-gray-600">平均評分</div>
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                <MessageSquare className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">
                  {stats.reviewCount}
                </div>
                <div className="text-sm text-gray-600">評價數量</div>
              </div>
            </div>
          </div>

          {/* Earnings */}
          {stats.totalEarnings > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center mr-3">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    {formatEarnings(stats.totalEarnings)}
                  </div>
                  <div className="text-sm text-gray-600">總收益</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Achievements Card */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          成就與里程碑
        </h3>
        
        <div className="space-y-3">
          {/* Member Since */}
          <div className="flex items-center">
            <Calendar className="w-4 h-4 text-gray-500 mr-2" />
            <span className="text-sm text-gray-600">
              {memberSince} 年加入平台
            </span>
          </div>

          {/* Years Active */}
          {yearsActive > 0 && (
            <div className="flex items-center">
              <TrendingUp className="w-4 h-4 text-gray-500 mr-2" />
              <span className="text-sm text-gray-600">
                活躍 {yearsActive} 年
              </span>
            </div>
          )}

          {/* Achievement Badges */}
          <div className="pt-2">
            <div className="flex flex-wrap gap-2">
              {stats.appsCreated >= 10 && (
                <Badge variant="secondary" className="text-xs">
                  <Award className="w-3 h-3 mr-1" />
                  多產創作者
                </Badge>
              )}
              
              {stats.totalDownloads >= 10000 && (
                <Badge variant="secondary" className="text-xs">
                  <Download className="w-3 h-3 mr-1" />
                  熱門創作者
                </Badge>
              )}
              
              {stats.rating >= 4.5 && stats.reviewCount >= 10 && (
                <Badge variant="secondary" className="text-xs">
                  <Star className="w-3 h-3 mr-1" />
                  優質創作者
                </Badge>
              )}
              
              {yearsActive >= 2 && (
                <Badge variant="secondary" className="text-xs">
                  <Calendar className="w-3 h-3 mr-1" />
                  資深成員
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Role Badge */}
      <Card className="p-4">
        <div className="flex items-center justify-center">
          <Badge 
            variant={creator.role === 'admin' ? 'default' : 'secondary'}
            className="text-sm"
          >
            {creator.role === 'admin' ? '平台管理員' : '認證創作者'}
          </Badge>
        </div>
      </Card>
    </div>
  )
}