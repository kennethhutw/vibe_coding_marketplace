'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Trophy, Clock, User, DollarSign, RefreshCw } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/common'
import { formatPrice, formatRelativeTime } from '@/lib/utils'

interface Bid {
  bidder: {
    _id: string
    username: string
    displayName: string
    avatar?: string
  }
  amount: number
  timestamp: Date
}

interface BidHistoryProps {
  auctionId: string
  currentBid: number
  bidCount: number
  refreshInterval?: number
  className?: string
}

export default function BidHistory({
  auctionId,
  currentBid,
  bidCount,
  refreshInterval = 30000, // 30 seconds
  className = ''
}: BidHistoryProps) {
  const [bids, setBids] = useState<Bid[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  
  const fetchBids = async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true)
      
      const response = await fetch(`/api/auctions/${auctionId}/bids`)
      const data = await response.json()
      
      if (data.success) {
        setBids(data.data.bids)
        setError('')
      } else {
        setError(data.error?.message || 'Failed to load bids')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load bids')
    } finally {
      setLoading(false)
      if (showRefreshing) setRefreshing(false)
    }
  }
  
  useEffect(() => {
    fetchBids()
    
    // Set up auto-refresh
    const interval = setInterval(() => {
      fetchBids()
    }, refreshInterval)
    
    return () => clearInterval(interval)
  }, [auctionId, refreshInterval])
  
  const handleRefresh = () => {
    fetchBids(true)
  }
  
  if (loading) {
    return (
      <Card className={`p-4 ${className}`}>
        <div className="flex justify-center items-center py-8">
          <LoadingSpinner size="md" />
        </div>
      </Card>
    )
  }
  
  if (error) {
    return (
      <Card className={`p-4 ${className}`}>
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button variant="outline" onClick={handleRefresh}>
            Try Again
          </Button>
        </div>
      </Card>
    )
  }
  
  return (
    <Card className={`${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-lg">Bid History</h3>
            <p className="text-sm text-gray-600">
              {bidCount} {bidCount === 1 ? 'bid' : 'bids'} • Current: {formatPrice(currentBid)}
            </p>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>
      
      {/* Bid List */}
      <div className="max-h-96 overflow-y-auto">
        {bids.length === 0 ? (
          <div className="p-8 text-center">
            <DollarSign className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-gray-500">No bids yet</p>
            <p className="text-sm text-gray-400 mt-1">Be the first to place a bid!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {bids.map((bid, index) => (
              <div key={`${bid.bidder._id}-${bid.timestamp}`} className="p-4">
                <div className="flex items-center justify-between">
                  {/* Bidder Info */}
                  <div className="flex items-center gap-3">
                    {/* Rank Badge */}
                    <div className="flex-shrink-0">
                      {index === 0 ? (
                        <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                          <Trophy className="w-4 h-4 text-yellow-600" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-600">
                            #{index + 1}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Avatar and Name */}
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 relative">
                        {bid.bidder.avatar ? (
                          <Image
                            src={bid.bidder.avatar}
                            alt={bid.bidder.displayName}
                            fill
                            className="object-cover rounded-full"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-gray-400" />
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <p className="font-medium text-sm">
                          {bid.bidder.displayName}
                        </p>
                        <p className="text-xs text-gray-500">
                          @{bid.bidder.username}
                        </p>
                      </div>
                    </div>
                    
                    {/* Highest Bid Badge */}
                    {index === 0 && (
                      <Badge variant="default" className="ml-2">
                        Highest Bid
                      </Badge>
                    )}
                  </div>
                  
                  {/* Bid Amount and Time */}
                  <div className="text-right">
                    <div className={`font-bold ${index === 0 ? 'text-green-600 text-lg' : 'text-gray-900'}`}>
                      {formatPrice(bid.amount)}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>{formatRelativeTime(new Date(bid.timestamp))}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Footer */}
      {bids.length > 0 && (
        <div className="p-3 border-t border-gray-200 bg-gray-50 text-center">
          <p className="text-xs text-gray-500">
            Bids are updated automatically every {refreshInterval / 1000} seconds
          </p>
        </div>
      )}
    </Card>
  )
}