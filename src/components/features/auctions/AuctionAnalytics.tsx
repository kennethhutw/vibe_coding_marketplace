'use client'

import { useState, useEffect } from 'react'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Clock,
  Target,
  Award,
  Activity
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/common'
import { formatPrice, formatNumber } from '@/lib/utils'

interface AuctionAnalyticsProps {
  auctionId?: string
  timeRange?: '24h' | '7d' | '30d' | 'all'
  className?: string
}

interface AnalyticsData {
  overview: {
    totalBids: number
    uniqueBidders: number
    averageBidAmount: number
    priceIncrease: number
    viewCount: number
    conversionRate: number
  }
  bidHistory: {
    timestamp: string
    amount: number
    bidder: string
  }[]
  priceProgression: {
    time: string
    price: number
  }[]
  bidderAnalysis: {
    newBidders: number
    returningBidders: number
    topBidder: {
      name: string
      totalBids: number
      highestBid: number
    }
  }
  performance: {
    competitiveness: number // 0-100 scale
    marketInterest: number // 0-100 scale
    priceGrowthRate: number // percentage
    timeToFirstBid: number // minutes
  }
}

export default function AuctionAnalytics({
  auctionId,
  timeRange = '7d',
  className = ''
}: AuctionAnalyticsProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  useEffect(() => {
    if (auctionId) {
      fetchAnalytics()
    }
  }, [auctionId, timeRange])
  
  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError('')
      
      const response = await fetch(`/api/auctions/${auctionId}/analytics?timeRange=${timeRange}`)
      const data = await response.json()
      
      if (data.success) {
        setAnalytics(data.data.analytics)
      } else {
        setError(data.error?.message || 'Failed to load analytics')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }
  
  if (loading) {
    return (
      <div className={`flex justify-center items-center py-12 ${className}`}>
        <LoadingSpinner size="lg" />
      </div>
    )
  }
  
  if (error || !analytics) {
    return (
      <Card className={`p-8 text-center ${className}`}>
        <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">分析數據載入失敗</h3>
        <p className="text-gray-600">{error || '無法載入分析數據'}</p>
      </Card>
    )
  }
  
  const getPerformanceColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }
  
  const getPerformanceBadge = (score: number) => {
    if (score >= 80) return { variant: 'default' as const, label: '優秀' }
    if (score >= 60) return { variant: 'secondary' as const, label: '良好' }
    return { variant: 'destructive' as const, label: '需改善' }
  }
  
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">總出價次數</p>
              <p className="text-2xl font-bold">{analytics.overview.totalBids}</p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span className="text-sm text-green-600">
              {analytics.overview.uniqueBidders} 位不同競標者
            </span>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">平均出價金額</p>
              <p className="text-2xl font-bold">
                {formatPrice(analytics.overview.averageBidAmount)}
              </p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <Target className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1">
            {analytics.overview.priceIncrease > 0 ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span className={`text-sm ${
              analytics.overview.priceIncrease > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {analytics.overview.priceIncrease > 0 ? '+' : ''}
              {formatPrice(analytics.overview.priceIncrease)} 增長
            </span>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">瀏覽轉換率</p>
              <p className="text-2xl font-bold">
                {(analytics.overview.conversionRate * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-2 bg-purple-100 rounded-lg">
              <Activity className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1">
            <Users className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              {formatNumber(analytics.overview.viewCount)} 次瀏覽
            </span>
          </div>
        </Card>
      </div>
      
      {/* Performance Metrics */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">拍賣表現分析</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold mb-1">
              <span className={getPerformanceColor(analytics.performance.competitiveness)}>
                {analytics.performance.competitiveness}
              </span>
              <span className="text-lg text-gray-500">/100</span>
            </div>
            <p className="text-sm text-gray-600 mb-2">競爭激烈度</p>
            <Badge {...getPerformanceBadge(analytics.performance.competitiveness)}>
              {getPerformanceBadge(analytics.performance.competitiveness).label}
            </Badge>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold mb-1">
              <span className={getPerformanceColor(analytics.performance.marketInterest)}>
                {analytics.performance.marketInterest}
              </span>
              <span className="text-lg text-gray-500">/100</span>
            </div>
            <p className="text-sm text-gray-600 mb-2">市場興趣度</p>
            <Badge {...getPerformanceBadge(analytics.performance.marketInterest)}>
              {getPerformanceBadge(analytics.performance.marketInterest).label}
            </Badge>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold mb-1">
              <span className={analytics.performance.priceGrowthRate > 0 ? 'text-green-600' : 'text-red-600'}>
                {analytics.performance.priceGrowthRate > 0 ? '+' : ''}
                {analytics.performance.priceGrowthRate.toFixed(1)}%
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-2">價格成長率</p>
            <Badge variant={analytics.performance.priceGrowthRate > 0 ? 'default' : 'destructive'}>
              {analytics.performance.priceGrowthRate > 0 ? '上漲' : '下跌'}
            </Badge>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold mb-1 text-blue-600">
              {analytics.performance.timeToFirstBid}
            </div>
            <p className="text-sm text-gray-600 mb-2">首次出價時間 (分鐘)</p>
            <Badge variant={analytics.performance.timeToFirstBid < 60 ? 'default' : 'secondary'}>
              {analytics.performance.timeToFirstBid < 60 ? '快速' : '緩慢'}
            </Badge>
          </div>
        </div>
      </Card>
      
      {/* Bidder Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">競標者分析</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div>
                <p className="font-medium text-blue-900">新競標者</p>
                <p className="text-sm text-blue-700">首次參與拍賣</p>
              </div>
              <div className="text-2xl font-bold text-blue-600">
                {analytics.bidderAnalysis.newBidders}
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div>
                <p className="font-medium text-green-900">回頭客</p>
                <p className="text-sm text-green-700">曾參與其他拍賣</p>
              </div>
              <div className="text-2xl font-bold text-green-600">
                {analytics.bidderAnalysis.returningBidders}
              </div>
            </div>
            
            {analytics.bidderAnalysis.topBidder && (
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-5 h-5 text-yellow-600" />
                  <p className="font-medium text-yellow-900">最活躍競標者</p>
                </div>
                <p className="text-sm text-yellow-800">
                  {analytics.bidderAnalysis.topBidder.name}
                </p>
                <div className="flex justify-between mt-2 text-sm">
                  <span className="text-yellow-700">
                    出價 {analytics.bidderAnalysis.topBidder.totalBids} 次
                  </span>
                  <span className="text-yellow-700 font-medium">
                    最高 {formatPrice(analytics.bidderAnalysis.topBidder.highestBid)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </Card>
        
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">最近出價記錄</h3>
          
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {analytics.bidHistory.slice(0, 10).map((bid, index) => (
              <div key={index} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                    index === 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-600'
                  }`}>
                    #{index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{bid.bidder}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(bid.timestamp).toLocaleString('zh-TW')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-medium ${index === 0 ? 'text-green-600' : 'text-gray-900'}`}>
                    {formatPrice(bid.amount)}
                  </p>
                </div>
              </div>
            ))}
            
            {analytics.bidHistory.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">尚無出價記錄</p>
              </div>
            )}
          </div>
        </Card>
      </div>
      
      {/* Insights and Recommendations */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">洞察與建議</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">表現亮點</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              {analytics.performance.competitiveness > 70 && (
                <li>• 競爭激烈，吸引了眾多競標者</li>
              )}
              {analytics.performance.priceGrowthRate > 20 && (
                <li>• 價格增長超過預期，市場反應良好</li>
              )}
              {analytics.performance.timeToFirstBid < 30 && (
                <li>• 快速獲得首次出價，顯示高度興趣</li>
              )}
              {analytics.overview.conversionRate > 0.1 && (
                <li>• 瀏覽轉換率良好，內容吸引力強</li>
              )}
            </ul>
          </div>
          
          <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <h4 className="font-medium text-yellow-900 mb-2">改善建議</h4>
            <ul className="text-sm text-yellow-800 space-y-1">
              {analytics.performance.marketInterest < 50 && (
                <li>• 考慮調整起標價或增加宣傳</li>
              )}
              {analytics.overview.conversionRate < 0.05 && (
                <li>• 優化拍賣描述和圖片展示</li>
              )}
              {analytics.performance.timeToFirstBid > 120 && (
                <li>• 檢視定價策略，可能起標價過高</li>
              )}
              {analytics.bidderAnalysis.newBidders < 2 && (
                <li>• 擴大宣傳範圍，吸引新用戶參與</li>
              )}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}