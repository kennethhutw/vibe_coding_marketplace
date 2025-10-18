'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { AdminStats } from '@/types'
import { 
  Users, 
  Package, 
  Gavel, 
  DollarSign, 
  AlertTriangle, 
  MessageSquare,
  TrendingUp,
  Calendar
} from 'lucide-react'

interface AdminDashboardProps {
  className?: string
}

export function AdminDashboard({ className }: AdminDashboardProps) {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin')
      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to fetch stats')
      }

      setStats(data.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`${className}`}>
        <Card className="p-6">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">載入失敗</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={fetchStats}>重試</Button>
          </div>
        </Card>
      </div>
    )
  }

  if (!stats) return null

  const statCards = [
    {
      title: '總用戶數',
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      change: `+${stats.newUsersToday} 今日新增`
    },
    {
      title: '總應用程式',
      value: stats.totalApps.toLocaleString(),
      icon: Package,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      change: `+${stats.newAppsToday} 今日新增`
    },
    {
      title: '總拍賣數',
      value: stats.totalAuctions.toLocaleString(),
      icon: Gavel,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      change: `${stats.completedAuctionsToday} 今日完成`
    },
    {
      title: '總收入',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      change: `${stats.totalTransactions} 筆交易`
    },
    {
      title: '待審核項目',
      value: stats.pendingReviews.toLocaleString(),
      icon: MessageSquare,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      change: stats.pendingReviews > 0 ? '需要處理' : '全部完成'
    },
    {
      title: '活躍糾紛',
      value: stats.activeDisputes.toLocaleString(),
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      change: stats.activeDisputes > 0 ? '需要關注' : '無糾紛'
    }
  ]

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">管理員儀表板</h1>
          <p className="text-gray-600">平台統計和管理概覽</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Calendar className="h-4 w-4" />
          <span>最後更新: {new Date().toLocaleString('zh-TW')}</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mb-2">
                    {stat.value}
                  </p>
                  <div className="flex items-center">
                    <Badge 
                      variant={stat.change.includes('需要') ? 'destructive' : 'secondary'}
                      className="text-xs"
                    >
                      {stat.change}
                    </Badge>
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button 
            variant="outline" 
            className="justify-start"
            onClick={() => window.location.href = '/admin/moderation'}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            內容審核
            {stats.pendingReviews > 0 && (
              <Badge variant="destructive" className="ml-auto">
                {stats.pendingReviews}
              </Badge>
            )}
          </Button>
          <Button 
            variant="outline" 
            className="justify-start"
            onClick={() => window.location.href = '/admin/users'}
          >
            <Users className="h-4 w-4 mr-2" />
            用戶管理
          </Button>
          <Button 
            variant="outline" 
            className="justify-start"
            onClick={() => window.location.href = '/admin/analytics'}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            數據分析
          </Button>
          <Button 
            variant="outline" 
            className="justify-start"
            onClick={() => window.location.href = '/admin/settings'}
          >
            <Package className="h-4 w-4 mr-2" />
            系統設定
          </Button>
        </div>
      </Card>
    </div>
  )
}