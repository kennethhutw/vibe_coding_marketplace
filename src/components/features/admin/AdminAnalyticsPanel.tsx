'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Package, 
  Gavel, 
  DollarSign,
  Calendar,
  Download,
  RefreshCw
} from 'lucide-react'

interface AnalyticsData {
  overview?: {
    totalUsers: number
    totalApps: number
    totalAuctions: number
    totalRevenue: number
    activeDisputes: number
  }
  userGrowth?: Array<{ _id: string; count: number }>
  usersByRole?: Array<{ _id: string; count: number }>
  appGrowth?: Array<{ _id: string; count: number }>
  appsByCategory?: Array<{ _id: string; count: number }>
  auctionActivity?: Array<{ _id: string; count: number; totalValue: number }>
  revenueData?: Array<{ _id: string; revenue: number; fees: number; count: number }>
}

interface AdminAnalyticsPanelProps {
  className?: string
}

export function AdminAnalyticsPanel({ className }: AdminAnalyticsPanelProps) {
  const [data, setData] = useState<AnalyticsData>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPeriod, setSelectedPeriod] = useState('30d')
  const [selectedType, setSelectedType] = useState('overview')

  useEffect(() => {
    fetchAnalytics()
  }, [selectedPeriod, selectedType])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        period: selectedPeriod,
        type: selectedType
      })

      const response = await fetch(`/api/admin/analytics?${params}`)
      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to fetch analytics')
      }

      setData(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const periodOptions = [
    { value: '7d', label: '7 天' },
    { value: '30d', label: '30 天' },
    { value: '90d', label: '90 天' },
    { value: '1y', label: '1 年' }
  ]

  const typeOptions = [
    { value: 'overview', label: '概覽', icon: BarChart3 },
    { value: 'users', label: '用戶分析', icon: Users },
    { value: 'apps', label: '應用程式分析', icon: Package },
    { value: 'auctions', label: '拍賣分析', icon: Gavel },
    { value: 'revenue', label: '收入分析', icon: DollarSign }
  ]

  const renderOverview = () => {
    if (!data.overview) return null

    const stats = [
      {
        title: '總用戶數',
        value: data.overview.totalUsers.toLocaleString(),
        icon: Users,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50'
      },
      {
        title: '總應用程式',
        value: data.overview.totalApps.toLocaleString(),
        icon: Package,
        color: 'text-green-600',
        bgColor: 'bg-green-50'
      },
      {
        title: '總拍賣數',
        value: data.overview.totalAuctions.toLocaleString(),
        icon: Gavel,
        color: 'text-purple-600',
        bgColor: 'bg-purple-50'
      },
      {
        title: '總收入',
        value: `$${data.overview.totalRevenue.toLocaleString()}`,
        icon: DollarSign,
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50'
      }
    ]

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    )
  }

  const renderUserAnalytics = () => {
    if (!data.usersByRole && !data.userGrowth) return null

    return (
      <div className="space-y-6">
        {data.usersByRole && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">用戶角色分布</h3>
            <div className="space-y-3">
              {data.usersByRole.map((item) => (
                <div key={item._id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Badge variant={item._id === 'admin' ? 'destructive' : item._id === 'creator' ? 'default' : 'secondary'}>
                      {item._id === 'admin' ? '管理員' : item._id === 'creator' ? '創作者' : '用戶'}
                    </Badge>
                  </div>
                  <span className="font-semibold">{item.count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {data.userGrowth && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">用戶增長趨勢</h3>
            <div className="space-y-2">
              {data.userGrowth.slice(-7).map((item) => (
                <div key={item._id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item._id}</span>
                  <span className="font-medium">+{item.count}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    )
  }

  const renderAppAnalytics = () => {
    if (!data.appsByCategory && !data.appGrowth) return null

    return (
      <div className="space-y-6">
        {data.appsByCategory && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">應用程式分類分布</h3>
            <div className="space-y-3">
              {data.appsByCategory.slice(0, 10).map((item) => (
                <div key={item._id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{item._id}</span>
                  <Badge variant="outline">{item.count}</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        {data.appGrowth && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">應用程式增長趨勢</h3>
            <div className="space-y-2">
              {data.appGrowth.slice(-7).map((item) => (
                <div key={item._id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item._id}</span>
                  <span className="font-medium">+{item.count}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    )
  }

  const renderAuctionAnalytics = () => {
    if (!data.auctionActivity) return null

    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">拍賣活動趨勢</h3>
        <div className="space-y-3">
          {data.auctionActivity.slice(-7).map((item) => (
            <div key={item._id} className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{item._id}</span>
              <div className="text-right">
                <div className="font-medium">{item.count} 場拍賣</div>
                <div className="text-sm text-gray-500">${item.totalValue.toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  const renderRevenueAnalytics = () => {
    if (!data.revenueData) return null

    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">收入趨勢</h3>
        <div className="space-y-3">
          {data.revenueData.slice(-7).map((item) => (
            <div key={item._id} className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{item._id}</span>
              <div className="text-right">
                <div className="font-medium">${item.revenue.toLocaleString()}</div>
                <div className="text-sm text-gray-500">手續費: ${item.fees.toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  const renderContent = () => {
    switch (selectedType) {
      case 'overview':
        return renderOverview()
      case 'users':
        return renderUserAnalytics()
      case 'apps':
        return renderAppAnalytics()
      case 'auctions':
        return renderAuctionAnalytics()
      case 'revenue':
        return renderRevenueAnalytics()
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">數據分析</h1>
          <p className="text-gray-600">平台數據分析和統計報告</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAnalytics}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            導出
          </Button>
        </div>
      </div>

      {/* Controls */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">時間範圍:</span>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm"
              >
                {periodOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {typeOptions.map((option) => {
              const Icon = option.icon
              return (
                <Button
                  key={option.value}
                  variant={selectedType === option.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedType(option.value)}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {option.label}
                </Button>
              )
            })}
          </div>
        </div>
      </Card>

      {/* Content */}
      {error ? (
        <Card className="p-6">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchAnalytics}>重試</Button>
          </div>
        </Card>
      ) : (
        renderContent()
      )}
    </div>
  )
}