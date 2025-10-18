'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Pagination } from '@/components/common/Pagination'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { TrendingUp, Clock, Trophy, X } from 'lucide-react'
import Link from 'next/link'

interface BidRecord {
  _id: string
  auction: {
    _id: string
    title: string
    app: {
      title: string
      logo: string
    }
    status: 'pending' | 'active' | 'ended' | 'cancelled'
    endTime: Date
    currentBid: number
    winner?: string
  }
  amount: number
  timestamp: Date
  isWinning: boolean
}

interface BidHistoryProps {
  limit?: number
  showHeader?: boolean
}

export function BidHistory({ limit, showHeader = true }: BidHistoryProps) {
  const [bids, setBids] = useState<BidRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState<'all' | 'active' | 'won' | 'lost'>('all')

  useEffect(() => {
    fetchBidHistory()
  }, [currentPage, filter, limit])

  const fetchBidHistory = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        filter,
        ...(limit && { limit: limit.toString() })
      })
      
      const response = await fetch(`/api/user/bids?${params}`)
      if (response.ok) {
        const data = await response.json()
        setBids(data.bids)
        setTotalPages(data.totalPages)
      }
    } catch (error) {
      console.error('Failed to fetch bid history:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (auction: BidRecord['auction'], isWinning: boolean) => {
    if (auction.status === 'ended') {
      if (auction.winner) {
        return isWinning ? (
          <Badge variant="success" className="flex items-center gap-1">
            <Trophy className="h-3 w-3" />
            得標
          </Badge>
        ) : (
          <Badge variant="secondary">未得標</Badge>
        )
      }
      return <Badge variant="secondary">已結束</Badge>
    }
    
    if (auction.status === 'active') {
      return isWinning ? (
        <Badge variant="warning" className="flex items-center gap-1">
          <TrendingUp className="h-3 w-3" />
          領先中
        </Badge>
      ) : (
        <Badge variant="outline">競標中</Badge>
      )
    }
    
    if (auction.status === 'cancelled') {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <X className="h-3 w-3" />
          已取消
        </Badge>
      )
    }
    
    return <Badge variant="outline">待開始</Badge>
  }

  const getTimeDisplay = (auction: BidRecord['auction']) => {
    if (auction.status === 'active') {
      const now = new Date()
      const endTime = new Date(auction.endTime)
      if (endTime > now) {
        return (
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="h-4 w-4 mr-1" />
            {formatDistanceToNow(endTime, { locale: zhTW, addSuffix: true })}結束
          </div>
        )
      }
    }
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div>
      {showHeader && (
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">競標紀錄</h2>
          <div className="flex gap-2">
            {(['all', 'active', 'won', 'lost'] as const).map((filterType) => (
              <button
                key={filterType}
                onClick={() => {
                  setFilter(filterType)
                  setCurrentPage(1)
                }}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  filter === filterType
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {filterType === 'all' && '全部'}
                {filterType === 'active' && '進行中'}
                {filterType === 'won' && '已得標'}
                {filterType === 'lost' && '未得標'}
              </button>
            ))}
          </div>
        </div>
      )}

      {bids.length === 0 ? (
        <Card className="p-8 text-center">
          <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">尚無競標紀錄</h3>
          <p className="text-gray-500 mb-4">開始參與拍賣來建立您的競標歷史</p>
          <Link
            href="/auctions"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            瀏覽拍賣
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {bids.map((bid) => (
            <Card key={bid._id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <img
                    src={bid.auction.app.logo || '/placeholder-app.png'}
                    alt={bid.auction.app.title}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Link
                        href={`/auctions/${bid.auction._id}`}
                        className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                      >
                        {bid.auction.title}
                      </Link>
                      {getStatusBadge(bid.auction, bid.isWinning)}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{bid.auction.app.title}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>競標金額: ${bid.amount.toLocaleString()}</span>
                      <span>目前最高價: ${bid.auction.currentBid.toLocaleString()}</span>
                      <span>
                        {formatDistanceToNow(new Date(bid.timestamp), { 
                          locale: zhTW, 
                          addSuffix: true 
                        })}
                      </span>
                    </div>
                    {getTimeDisplay(bid.auction)}
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {!limit && totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}