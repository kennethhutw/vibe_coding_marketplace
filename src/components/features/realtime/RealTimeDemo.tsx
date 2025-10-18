'use client'

import { useState, useEffect } from 'react'
import { useSocket } from '@/hooks/useSocket'
import { useRealTimeNotifications } from '@/hooks/useRealTimeNotifications'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Wifi, 
  WifiOff, 
  Bell, 
  MessageCircle, 
  Users, 
  Activity,
  Send,
  Zap
} from 'lucide-react'
import { RealTimeAuctionCard } from '../auctions/RealTimeAuctionCard'
import { MessageCenter } from '../messaging/MessageCenter'
import { NotificationCenter } from '../notifications/NotificationCenter'

export function RealTimeDemo() {
  const {
    isConnected,
    unreadNotifications,
    onlineUsers,
    joinDashboard,
    sendMessage
  } = useSocket()
  
  const {
    notifications,
    showToastNotification,
    markAsRead
  } = useRealTimeNotifications()
  
  const [activeTab, setActiveTab] = useState<'auction' | 'messaging' | 'notifications'>('auction')
  const [testMessage, setTestMessage] = useState('')
  const [testUserId, setTestUserId] = useState('')
  
  useEffect(() => {
    // Join dashboard for real-time updates
    joinDashboard()
  }, [])
  
  const handleSendTestMessage = () => {
    if (testMessage && testUserId) {
      sendMessage(testUserId, testMessage)
      setTestMessage('')
    }
  }
  
  const handleTestNotification = () => {
    const testNotification = {
      id: Date.now().toString(),
      type: 'system',
      title: '測試通知',
      message: '這是一個測試通知，用於演示實時通知系統。',
      actionUrl: '/test',
      createdAt: new Date(),
      priority: 'medium' as const
    }
    
    showToastNotification(testNotification)
  }
  
  const mockAuction = {
    _id: 'demo-auction-1',
    title: '演示拍賣 - React 電商平台',
    description: '一個完整的 React 電商平台，包含購物車、支付和管理功能',
    currentBid: 1500,
    bidCount: 12,
    startingPrice: 500,
    endTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
    status: 'active' as const,
    bids: [
      {
        bidder: { username: 'developer1', avatar: '' },
        amount: 1500,
        timestamp: new Date()
      },
      {
        bidder: { username: 'coder2', avatar: '' },
        amount: 1400,
        timestamp: new Date(Date.now() - 300000)
      }
    ],
    app: {
      title: 'React 電商平台',
      media: {
        logo: '/api/placeholder/100/100',
        screenshots: ['/api/placeholder/400/300']
      }
    }
  }
  
  const mockConversations = [
    {
      userId: 'user1',
      username: 'Alice Chen',
      lastMessage: {
        from: 'user1',
        to: 'current-user',
        message: '你好，關於那個拍賣項目...',
        type: 'text' as const,
        timestamp: new Date()
      },
      unreadCount: 2
    },
    {
      userId: 'user2',
      username: 'Bob Wang',
      lastMessage: {
        from: 'current-user',
        to: 'user2',
        message: '好的，我會考慮的',
        type: 'text' as const,
        timestamp: new Date(Date.now() - 600000)
      },
      unreadCount: 0
    }
  ]
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">實時通信系統演示</h1>
        
        {/* Status Bar */}
        <div className="flex items-center gap-6 mb-6">
          <div className="flex items-center gap-2">
            {isConnected ? (
              <Wifi className="w-5 h-5 text-green-500" />
            ) : (
              <WifiOff className="w-5 h-5 text-red-500" />
            )}
            <span className={`font-medium ${
              isConnected ? 'text-green-700' : 'text-red-700'
            }`}>
              {isConnected ? '已連接' : '連接中...'}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-500" />
            <span className="font-medium text-gray-700">通知</span>
            <Badge variant="secondary">{unreadNotifications}</Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-500" />
            <span className="font-medium text-gray-700">在線用戶</span>
            <Badge variant="secondary">{onlineUsers}</Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-orange-500" />
            <span className="font-medium text-gray-700">系統狀態</span>
            <Badge variant={isConnected ? "default" : "destructive"}>
              {isConnected ? '正常' : '異常'}
            </Badge>
          </div>
        </div>
        
        {/* Test Controls */}
        <div className="flex gap-4 mb-6">
          <Button onClick={handleTestNotification} variant="outline">
            <Zap className="w-4 h-4 mr-2" />
            測試通知
          </Button>
          
          <div className="flex gap-2">
            <input
              type="text"
              value={testUserId}
              onChange={(e) => setTestUserId(e.target.value)}
              placeholder="用戶 ID"
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            />
            <input
              type="text"
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              placeholder="測試訊息"
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            />
            <Button onClick={handleSendTestMessage} size="sm">
              <Send className="w-4 h-4 mr-2" />
              發送
            </Button>
          </div>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex gap-2">
          {[
            { key: 'auction', label: '實時拍賣', icon: Activity },
            { key: 'messaging', label: '即時訊息', icon: MessageCircle },
            { key: 'notifications', label: '通知中心', icon: Bell }
          ].map(({ key, label, icon: Icon }) => (
            <Button
              key={key}
              variant={activeTab === key ? "default" : "ghost"}
              onClick={() => setActiveTab(key as any)}
              className="flex items-center gap-2"
            >
              <Icon className="w-4 h-4" />
              {label}
            </Button>
          ))}
        </div>
      </div>
      
      {/* Content */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        {activeTab === 'auction' && (
          <div>
            <h2 className="text-xl font-semibold mb-4">實時拍賣演示</h2>
            <p className="text-gray-600 mb-6">
              這個組件展示了實時拍賣功能，包括即時出價更新、倒數計時器和參與者統計。
            </p>
            <div className="max-w-md">
              <RealTimeAuctionCard 
                auction={mockAuction}
                onBidPlaced={async (auctionId, amount) => {
                  console.log(`Bid placed: ${amount} on auction ${auctionId}`)
                  // In real implementation, this would call the bid API
                }}
              />
            </div>
          </div>
        )}
        
        {activeTab === 'messaging' && (
          <div>
            <h2 className="text-xl font-semibold mb-4">即時訊息演示</h2>
            <p className="text-gray-600 mb-6">
              這個組件展示了用戶間的即時訊息功能，包括打字指示器和訊息狀態。
            </p>
            <MessageCenter 
              initialConversations={mockConversations}
              selectedUserId="user1"
            />
          </div>
        )}
        
        {activeTab === 'notifications' && (
          <div>
            <h2 className="text-xl font-semibold mb-4">通知中心演示</h2>
            <p className="text-gray-600 mb-6">
              這個組件展示了實時通知系統，包括不同類型的通知和優先級處理。
            </p>
            <div className="flex justify-center">
              <NotificationCenter 
                initialNotifications={notifications}
                onNotificationClick={(notification) => {
                  console.log('Notification clicked:', notification)
                  if (!notification.isRead) {
                    markAsRead([notification.id])
                  }
                }}
              />
            </div>
          </div>
        )}
      </div>
      
      {/* System Info */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">系統資訊</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">WebSocket 狀態:</span>
            <span className={`ml-2 font-medium ${
              isConnected ? 'text-green-600' : 'text-red-600'
            }`}>
              {isConnected ? '已連接' : '未連接'}
            </span>
          </div>
          <div>
            <span className="text-gray-600">未讀通知:</span>
            <span className="ml-2 font-medium text-blue-600">{unreadNotifications}</span>
          </div>
          <div>
            <span className="text-gray-600">在線用戶:</span>
            <span className="ml-2 font-medium text-purple-600">{onlineUsers}</span>
          </div>
          <div>
            <span className="text-gray-600">最後更新:</span>
            <span className="ml-2 font-medium text-gray-600">
              {new Date().toLocaleTimeString('zh-TW')}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}