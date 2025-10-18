'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  Play, 
  Pause, 
  BarChart3,
  Clock,
  DollarSign,
  Users,
  TrendingUp
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/common'
import { CreateAuctionForm } from '@/components/features/auctions'
import { formatPrice, formatDate, formatRelativeTime } from '@/lib/utils'
import { Auction } from '@/types'

interface AuctionStats {
  total: number
  active: number
  pending: number
  ended: number
  totalRevenue: number
  averageBid: number
}

interface AuctionManagementDashboardProps {
  className?: string
}

export default function AuctionManagementDashboard({
  className = ''
}: AuctionManagementDashboardProps) {
  const { data: session } = useSession()
  const [auctions, setAuctions] = useState<(Auction & {
    app?: { title: string; category: string }
  })[]>([])
  const [stats, setStats] = useState<AuctionStats>({
    total: 0,
    active: 0,
    pending: 0,
    ended: 0,
    totalRevenue: 0,
    averageBid: 0
  })
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [selectedAuction, setSelectedAuction] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  
  useEffect(() => {
    if (session?.user) {
      fetchCreatorAuctions()
    }
  }, [session])
  
  const fetchCreatorAuctions = async () => {
    try {
      setLoading(true)
      
      const response = await fetch('/api/auctions?creator=me&limit=50')
      const data = await response.json()
      
      if (data.success) {
        setAuctions(data.data.auctions)
        calculateStats(data.data.auctions)
      }
    } catch (error) {
      console.error('Failed to fetch auctions:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const calculateStats = (auctionList: any[]) => {
    const stats = auctionList.reduce((acc, auction) => {
      acc.total++
      
      switch (auction.status) {
        case 'active':
          acc.active++
          break
        case 'pending':
          acc.pending++
          break
        case 'ended':
          acc.ended++
          if (auction.winner) {
            acc.totalRevenue += auction.currentBid
          }
          break
      }
      
      return acc
    }, {
      total: 0,
      active: 0,
      pending: 0,
      ended: 0,
      totalRevenue: 0,
      averageBid: 0
    })
    
    stats.averageBid = stats.ended > 0 ? stats.totalRevenue / stats.ended : 0
    setStats(stats)
  }
  
  const handleCancelAuction = async (auctionId: string) => {
    if (!confirm('確定要取消這個拍賣嗎？此操作無法復原。')) {
      return
    }
    
    try {
      setActionLoading(auctionId)
      
      const response = await fetch(`/api/auctions/${auctionId}`, {
        method: 'DELETE'
      })
      
      const data = await response.json()
      
      if (data.success) {
        await fetchCreatorAuctions()
      } else {
        alert(data.error?.message || '取消拍賣失敗')
      }
    } catch (error) {
      console.error('Failed to cancel auction:', error)
      alert('取消拍賣失敗')
    } finally {
      setActionLoading(null)
    }
  }
  
  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { variant: 'secondary' as const, label: '待審核' },
      active: { variant: 'default' as const, label: '進行中' },
      ended: { variant: 'outline' as const, label: '已結束' },
      cancelled: { variant: 'destructive' as const, label: '已取消' }
    }
    
    const config = variants[status as keyof typeof variants] || variants.pending
    
    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    )
  }
  
  const getTimeStatus = (auction: any) => {
    const now = new Date()
    const endTime = new Date(auction.endTime)
    const timeRemaining = endTime.getTime() - now.getTime()
    
    if (auction.status === 'ended') {
      return '已結束'
    } else if (auction.status === 'pending') {
      return '等待開始'
    } else if (timeRemaining <= 0) {
      return '即將結束'
    } else if (timeRemaining < 3600000) { // Less than 1 hour
      return `${Math.floor(timeRemaining / 60000)} 分鐘後結束`
    } else if (timeRemaining < 86400000) { // Less than 1 day
      return `${Math.floor(timeRemaining / 3600000)} 小時後結束`
    } else {
      return `${Math.floor(timeRemaining / 86400000)} 天後結束`
    }
  }
  
  if (loading) {
    return (
      <div className={`flex justify-center items-center py-12 ${className}`}>
        <LoadingSpinner size="lg" />
      </div>
    )
  }
  
  return (
    <div className={className}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">拍賣管理</h2>
          <p className="text-gray-600 mt-1">管理您的拍賣項目</p>
        </div>
        
        <Button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          建立拍賣
        </Button>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">總拍賣數</p>
              <p className="text-xl font-bold">{stats.total}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Play className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">進行中</p>
              <p className="text-xl font-bold">{stats.active}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">待審核</p>
              <p className="text-xl font-bold">{stats.pending}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <DollarSign className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">總收入</p>
              <p className="text-xl font-bold">{formatPrice(stats.totalRevenue)}</p>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Auctions Table */}
      <Card>
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">我的拍賣</h3>
        </div>
        
        <div className="overflow-x-auto">
          {auctions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <BarChart3 className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">還沒有拍賣</h3>
              <p className="text-gray-600 mb-4">建立您的第一個拍賣來開始銷售應用程式</p>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                建立拍賣
              </Button>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    拍賣項目
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    狀態
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    目前出價
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    出價次數
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    時間狀態
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {auctions.map((auction) => (
                  <tr key={auction._id.toString()} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {auction.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          {auction.app?.title} • {auction.app?.category}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(auction.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {formatPrice(auction.currentBid || auction.startingPrice)}
                      </div>
                      <div className="text-xs text-gray-500">
                        起標: {formatPrice(auction.startingPrice)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{auction.bidCount}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {getTimeStatus(auction)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatDate(auction.endTime)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(`/auctions/${auction._id}`, '_blank')}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        
                        {auction.status === 'pending' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedAuction(auction._id.toString())}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {(auction.status === 'pending' || (auction.status === 'active' && auction.bidCount === 0)) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCancelAuction(auction._id.toString())}
                            disabled={actionLoading === auction._id.toString()}
                            className="text-red-600 hover:text-red-700"
                          >
                            {actionLoading === auction._id.toString() ? (
                              <LoadingSpinner size="sm" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
      
      {/* Create Auction Modal */}
      <CreateAuctionForm
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSuccess={() => {
          setShowCreateForm(false)
          fetchCreatorAuctions()
        }}
      />
    </div>
  )
}