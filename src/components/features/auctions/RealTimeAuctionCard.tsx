'use client'

import { useState, useEffect } from 'react'
import { useSocket } from '@/hooks/useSocket'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { Clock, Users, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Bid {
  bidder: {
    username: string
    avatar?: string
  }
  amount: number
  timestamp: Date
}

interface AuctionData {
  _id: string
  title: string
  description: string
  currentBid: number
  bidCount: number
  startingPrice: number
  endTime: Date
  status: 'active' | 'ended' | 'pending'
  bids: Bid[]
  app: {
    title: string
    media: {
      logo: string
      screenshots: string[]
    }
  }
}

interface RealTimeAuctionCardProps {
  auction: AuctionData
  onBidPlaced?: (auctionId: string, amount: number) => void
  showBidForm?: boolean
}

export function RealTimeAuctionCard({ 
  auction, 
  onBidPlaced, 
  showBidForm = true 
}: RealTimeAuctionCardProps) {
  const { 
    joinAuction, 
    leaveAuction, 
    subscribeToAuctionUpdates, 
    subscribeToAuctionState,
    isConnected 
  } = useSocket()
  
  const [currentBid, setCurrentBid] = useState(auction.currentBid)
  const [bidCount, setBidCount] = useState(auction.bidCount)
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [recentBids, setRecentBids] = useState<Bid[]>(auction.bids || [])
  const [bidAmount, setBidAmount] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [participants, setParticipants] = useState(0)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  
  useEffect(() => {
    // Join auction room when component mounts
    joinAuction(auction._id)
    
    // Subscribe to auction updates
    const unsubscribeUpdates = subscribeToAuctionUpdates?.((update) => {
      if (update.auctionId !== auction._id) return
      
      setLastUpdate(new Date())
      
      switch (update.type) {
        case 'bid_placed':
          setCurrentBid(update.data.amount)
          setBidCount(prev => prev + 1)
          setRecentBids(prev => [update.data, ...prev.slice(0, 4)])
          break
          
        case 'time_update':
          setTimeRemaining(update.data.timeRemaining)
          break
          
        case 'auction_ended':
          setTimeRemaining(0)
          break
          
        case 'status_change':
          // Handle status changes
          break
      }
    })
    
    // Subscribe to auction state
    const unsubscribeState = subscribeToAuctionState?.((state) => {
      if (state.auctionId !== auction._id) return
      
      setCurrentBid(state.currentBid)
      setBidCount(state.bidCount)
      setTimeRemaining(state.timeRemaining)
      setRecentBids(state.bids || [])
    })
    
    return () => {
      leaveAuction(auction._id)
      unsubscribeUpdates?.()
      unsubscribeState?.()
    }
  }, [auction._id])
  
  useEffect(() => {
    // Calculate initial time remaining
    const calculateTimeRemaining = () => {
      const now = new Date().getTime()
      const end = new Date(auction.endTime).getTime()
      return Math.max(0, end - now)
    }
    
    setTimeRemaining(calculateTimeRemaining())
    
    // Update time every second for local countdown
    const interval = setInterval(() => {
      const remaining = calculateTimeRemaining()
      setTimeRemaining(remaining)
      
      if (remaining <= 0) {
        clearInterval(interval)
      }
    }, 1000)
    
    return () => clearInterval(interval)
  }, [auction.endTime])
  
  const formatTimeRemaining = (ms: number) => {
    if (ms <= 0) return '已結束'
    
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    
    if (days > 0) return `${days}天 ${hours % 24}小時`
    if (hours > 0) return `${hours}小時 ${minutes % 60}分鐘`
    if (minutes > 0) return `${minutes}分鐘 ${seconds % 60}秒`
    return `${seconds}秒`
  }
  
  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bidAmount || isSubmitting) return
    
    const amount = parseFloat(bidAmount)
    if (amount <= currentBid) {
      alert('出價必須高於當前最高價')
      return
    }
    
    setIsSubmitting(true)
    try {
      await onBidPlaced?.(auction._id, amount)
      setBidAmount('')
    } catch (error) {
      console.error('Failed to place bid:', error)
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const getMinBidAmount = () => {
    return currentBid > 0 ? currentBid + 100 : auction.startingPrice
  }
  
  const isAuctionActive = auction.status === 'active' && timeRemaining > 0
  
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="relative">
        <img 
          src={auction.app.media.screenshots[0] || auction.app.media.logo} 
          alt={auction.app.title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-4 right-4">
          <Badge variant={isAuctionActive ? "default" : "secondary"}>
            {isAuctionActive ? '進行中' : '已結束'}
          </Badge>
        </div>
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-black/70 text-white p-3 rounded-lg">
            <h3 className="font-bold text-lg">{auction.app.title}</h3>
            <p className="text-sm opacity-90">{auction.title}</p>
          </div>
        </div>
      </div>
      
      {/* Auction Info */}
      <div className="p-6">
        {/* Current Bid */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-600">當前最高價</p>
            <p className="text-2xl font-bold text-green-600">
              ${currentBid.toLocaleString()}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">出價次數</p>
            <p className="text-xl font-semibold">{bidCount}</p>
          </div>
        </div>
        
        {/* Time Remaining */}
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-600">剩餘時間:</span>
          <span className={`font-semibold ${
            timeRemaining < 3600000 ? 'text-red-600' : 'text-gray-900'
          }`}>
            {formatTimeRemaining(timeRemaining)}
          </span>
        </div>
        
        {/* Connection Status */}
        <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <span>{isConnected ? '已連接' : '連接中...'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{participants} 人觀看</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            <span>更新於 {formatDistanceToNow(lastUpdate, { locale: zhTW, addSuffix: true })}</span>
          </div>
        </div>
        
        {/* Recent Bids */}
        {recentBids.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">最近出價</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {recentBids.slice(0, 3).map((bid, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{bid.bidder.username}</span>
                  <span className="font-semibold">${bid.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Bid Form */}
        {showBidForm && isAuctionActive && (
          <form onSubmit={handleBidSubmit} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                您的出價 (最低 ${getMinBidAmount().toLocaleString()})
              </label>
              <input
                type="number"
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                min={getMinBidAmount()}
                step="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={`${getMinBidAmount()}`}
                disabled={isSubmitting}
              />
            </div>
            <Button 
              type="submit" 
              className="w-full"
              disabled={isSubmitting || !bidAmount}
            >
              {isSubmitting ? '出價中...' : '立即出價'}
            </Button>
          </form>
        )}
        
        {!isAuctionActive && (
          <div className="text-center py-4">
            <p className="text-gray-600">
              {auction.status === 'ended' ? '拍賣已結束' : '拍賣尚未開始'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}