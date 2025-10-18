'use client'

import { useSession } from 'next-auth/react'
import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { BidHistory } from '@/components/features/user/BidHistory'
import { WatchList } from '@/components/features/user/WatchList'
import { WonProjects } from '@/components/features/user/WonProjects'
import { TransactionHistory } from '@/components/features/user/TransactionHistory'
import { NotificationCenter } from '@/components/features/user/NotificationCenter'
import { UserPreferences } from '@/components/features/user/UserPreferences'
import { 
  TrendingUp, 
  Heart, 
  Trophy, 
  CreditCard, 
  Bell, 
  Settings,
  Activity,
  DollarSign
} from 'lucide-react'

type DashboardTab = 'overview' | 'bids' | 'watchlist' | 'won' | 'transactions' | 'notifications' | 'preferences'

interface DashboardStats {
  totalBids: number
  activeBids: number
  wonAuctions: number
  totalSpent: number
  watchlistItems: number
  unreadNotifications: number
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview')
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch('/api/user/dashboard/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'overview', label: '總覽', icon: Activity },
    { id: 'bids', label: '競標紀錄', icon: TrendingUp },
    { id: 'watchlist', label: '追蹤清單', icon: Heart },
    { id: 'won', label: '得標專案', icon: Trophy },
    { id: 'transactions', label: '交易歷史', icon: CreditCard },
    { id: 'notifications', label: '通知中心', icon: Bell },
    { id: 'preferences', label: '偏好設定', icon: Settings },
  ] as const

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          歡迎回來，{session?.user?.displayName || session?.user?.username}
        </h1>
        <p className="text-gray-600">
          管理您的競標活動、追蹤項目和個人設定
        </p>
      </div>

      {/* Stats Overview */}
      {activeTab === 'overview' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">總競標次數</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalBids}</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">進行中競標</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeBids}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <Trophy className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">得標項目</p>
                <p className="text-2xl font-bold text-gray-900">{stats.wonAuctions}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">總支出</p>
                <p className="text-2xl font-bold text-gray-900">${stats.totalSpent.toLocaleString()}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">追蹤項目</p>
                <p className="text-2xl font-bold text-gray-900">{stats.watchlistItems}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <Bell className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">未讀通知</p>
                <p className="text-2xl font-bold text-gray-900">{stats.unreadNotifications}</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as DashboardTab)}
                className={`
                  flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap
                  ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <Icon className="h-5 w-5 mr-2" />
                {tab.label}
                {tab.id === 'notifications' && stats?.unreadNotifications > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {stats.unreadNotifications}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">最近競標活動</h3>
                <BidHistory limit={5} showHeader={false} />
                <div className="mt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveTab('bids')}
                    className="w-full"
                  >
                    查看全部競標紀錄
                  </Button>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">追蹤清單</h3>
                <WatchList limit={5} showHeader={false} />
                <div className="mt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveTab('watchlist')}
                    className="w-full"
                  >
                    查看完整追蹤清單
                  </Button>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">最新通知</h3>
              <NotificationCenter limit={3} showHeader={false} />
              <div className="mt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setActiveTab('notifications')}
                  className="w-full"
                >
                  查看所有通知
                </Button>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'bids' && <BidHistory />}
        {activeTab === 'watchlist' && <WatchList />}
        {activeTab === 'won' && <WonProjects />}
        {activeTab === 'transactions' && <TransactionHistory />}
        {activeTab === 'notifications' && <NotificationCenter />}
        {activeTab === 'preferences' && <UserPreferences />}
      </div>
    </div>
  )
}