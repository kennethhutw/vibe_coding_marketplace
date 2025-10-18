'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { io, Socket } from 'socket.io-client'
import { 
  Wifi, 
  WifiOff, 
  Bell, 
  Clock, 
  DollarSign, 
  Users,
  TrendingUp,
  AlertCircle
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatPrice, formatRelativeTime } from '@/lib/utils'
import { Auction } from '@/types'

interface LiveAuctionStatusProps {
  auction: Auction
  onAuctionUpdate?: (update: any) => void
  className?: string
}

interface AuctionUpdate {
  auctionId: string
  type: 'bid_placed' | 'auction_ended' | 'time_update' | 'status_change'
  data: any
  timestamp: Date
}

interface ConnectionStatus {
  connected: boolean
  reconnecting: boolean
  error?: string
}

export default function LiveAuctionStatus({
  auction,
  onAuctionUpdate,
  className = ''
}: LiveAuctionStatusProps) {
  const { data: session } = useSession()
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    connected: false,
    reconnecting: false
  })
  const [liveData, setLiveData] = useState({
    currentBid: auction.currentBid,
    bidCount: auction.bidCount,
    timeRemaining: 0,
    status: auction.status,
    lastUpdate: new Date()
  })
  const [recentUpdates, setRecentUpdates] = useState<AuctionUpdate[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  
  const socketRef = useRef<Socket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  // Calculate initial time remaining
  useEffect(() => {
    const calculateTimeRemaining = () => {
      const now = new Date().getTime()
      const end = new Date(auction.endTime).getTime()
      return Math.max(0, end - now)
    }
    
    setLiveData(prev => ({
      ...prev,
      timeRemaining: calculateTimeRemaining()
    }))
    
    // Update time every second
    const interval = setInterval(() => {
      setLiveData(prev => ({
        ...prev,
        timeRemaining: calculateTimeRemaining()
      }))
    }, 1000)
    
    return () => clearInterval(interval)
  }, [auction.endTime])
  
  // Initialize WebSocket connection
  useEffect(() => {
    if (!auction._id) return
    
    const connectWebSocket = () => {
      try {
        setConnectionStatus(prev => ({ ...prev, reconnecting: true }))
        
        const socket = io(process.env.NEXT_PUBLIC_WS_URL || '', {
          path: '/api/socket',
          transports: ['websocket', 'polling']
        })
        
        socket.on('connect', () => {
          console.log('Connected to WebSocket')
          setConnectionStatus({ connected: true, reconnecting: false })
          
          // Join auction room
          socket.emit('join_auction', auction._id.toString())
          
          // Join user dashboard if authenticated
          if (session?.user?.id) {
            socket.emit('join_user_dashboard', session.user.id)
          }
        })
        
        socket.on('disconnect', () => {
          console.log('Disconnected from WebSocket')
          setConnectionStatus({ connected: false, reconnecting: false })
        })
        
        socket.on('connect_error', (error) => {
          console.error('WebSocket connection error:', error)
          setConnectionStatus({ 
            connected: false, 
            reconnecting: false, 
            error: error.message 
          })
        })
        
        // Handle auction state updates
        socket.on('auction_state', (state) => {
          setLiveData(prev => ({
            ...prev,
            ...state,
            lastUpdate: new Date()
          }))
        })
        
        // Handle real-time auction updates
        socket.on('auction_update', (update: AuctionUpdate) => {
          handleAuctionUpdate(update)
        })
        
        // Handle user notifications
        socket.on('notification', (notification) => {
          setNotifications(prev => [notification, ...prev.slice(0, 4)])
        })
        
        socketRef.current = socket
        
      } catch (error) {
        console.error('Failed to connect WebSocket:', error)
        setConnectionStatus({ 
          connected: false, 
          reconnecting: false, 
          error: 'Connection failed' 
        })
      }
    }
    
    connectWebSocket()
    
    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave_auction', auction._id.toString())
        socketRef.current.disconnect()
        socketRef.current = null
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
    }
  }, [auction._id, session?.user?.id])
  
  const handleAuctionUpdate = (update: AuctionUpdate) => {
    console.log('Auction update received:', update)
    
    // Update live data based on update type
    switch (update.type) {
      case 'bid_placed':
        setLiveData(prev => ({
          ...prev,
          currentBid: update.data.currentBid || prev.currentBid,
          bidCount: update.data.bidCount || prev.bidCount,
          lastUpdate: new Date()
        }))
        break
        
      case 'auction_ended':
        setLiveData(prev => ({
          ...prev,
          status: 'ended',
          lastUpdate: new Date()
        }))
        break
        
      case 'time_update':
        setLiveData(prev => ({
          ...prev,
          timeRemaining: update.data.timeRemaining,
          lastUpdate: new Date()
        }))
        break
        
      case 'status_change':
        setLiveData(prev => ({
          ...prev,
          status: update.data.status,
          lastUpdate: new Date()
        }))
        break
    }
    
    // Add to recent updates
    setRecentUpdates(prev => [update, ...prev.slice(0, 9)])
    
    // Call parent callback
    onAuctionUpdate?.(update)
  }
  
  const reconnectWebSocket = () => {
    if (socketRef.current) {
      socketRef.current.disconnect()
    }
    
    reconnectTimeoutRef.current = setTimeout(() => {
      // Re-run the connection effect
      window.location.reload()
    }, 1000)
  }
  
  const formatTimeRemaining = (ms: number): string => {
    if (ms <= 0) return 'Ended'
    
    const days = Math.floor(ms / (1000 * 60 * 60 * 24))
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((ms % (1000 * 60)) / 1000)
    
    if (days > 0) return `${days}d ${hours}h`
    if (hours > 0) return `${hours}h ${minutes}m`
    if (minutes > 0) return `${minutes}m ${seconds}s`
    return `${seconds}s`
  }
  
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'active': return 'text-green-600'
      case 'pending': return 'text-yellow-600'
      case 'ended': return 'text-gray-600'
      case 'cancelled': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }
  
  const getUrgencyColor = (timeRemaining: number): string => {
    if (timeRemaining <= 0) return 'text-gray-600'
    if (timeRemaining < 60 * 60 * 1000) return 'text-red-600' // Less than 1 hour
    if (timeRemaining < 24 * 60 * 60 * 1000) return 'text-orange-600' // Less than 1 day
    return 'text-gray-600'
  }
  
  return (
    <div className={className}>
      {/* Connection Status */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {connectionStatus.connected ? (
            <div className="flex items-center gap-1 text-green-600">
              <Wifi className="w-4 h-4" />
              <span className="text-sm">Live</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-red-600">
              <WifiOff className="w-4 h-4" />
              <span className="text-sm">
                {connectionStatus.reconnecting ? 'Connecting...' : 'Offline'}
              </span>
            </div>
          )}
          
          <Badge variant="outline" className="text-xs">
            Updated {formatRelativeTime(liveData.lastUpdate)}
          </Badge>
        </div>
        
        {!connectionStatus.connected && (
          <Button
            variant="outline"
            size="sm"
            onClick={reconnectWebSocket}
            disabled={connectionStatus.reconnecting}
          >
            Reconnect
          </Button>
        )}
      </div>
      
      {/* Live Auction Data */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-600" />
            <div>
              <p className="text-xs text-gray-600">Current Bid</p>
              <p className="font-semibold">{formatPrice(liveData.currentBid)}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <div>
              <p className="text-xs text-gray-600">Bids</p>
              <p className="font-semibold">{liveData.bidCount}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <Clock className={`w-4 h-4 ${getUrgencyColor(liveData.timeRemaining)}`} />
            <div>
              <p className="text-xs text-gray-600">Time Left</p>
              <p className={`font-semibold ${getUrgencyColor(liveData.timeRemaining)}`}>
                {formatTimeRemaining(liveData.timeRemaining)}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <TrendingUp className={`w-4 h-4 ${getStatusColor(liveData.status)}`} />
            <div>
              <p className="text-xs text-gray-600">Status</p>
              <p className={`font-semibold capitalize ${getStatusColor(liveData.status)}`}>
                {liveData.status}
              </p>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Recent Updates */}
      {recentUpdates.length > 0 && (
        <Card className="p-4 mb-4">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Recent Activity
          </h4>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {recentUpdates.slice(0, 5).map((update, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600">
                  {update.type === 'bid_placed' && 'New bid placed'}
                  {update.type === 'auction_ended' && 'Auction ended'}
                  {update.type === 'status_change' && 'Status changed'}
                  {update.type === 'time_update' && 'Time updated'}
                </span>
                <span className="text-xs text-gray-400 ml-auto">
                  {formatRelativeTime(new Date(update.timestamp))}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
      
      {/* Notifications */}
      {notifications.length > 0 && (
        <Card className="p-4">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Notifications
          </h4>
          <div className="space-y-2">
            {notifications.slice(0, 3).map((notification, index) => (
              <div key={index} className="flex items-start gap-2 p-2 bg-blue-50 rounded text-sm">
                <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900">{notification.title}</p>
                  <p className="text-blue-700">{notification.message}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
      
      {/* Connection Error */}
      {connectionStatus.error && (
        <Card className="p-4 border-red-200 bg-red-50">
          <div className="flex items-center gap-2 text-red-700">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">Connection Error: {connectionStatus.error}</span>
          </div>
        </Card>
      )}
    </div>
  )
}