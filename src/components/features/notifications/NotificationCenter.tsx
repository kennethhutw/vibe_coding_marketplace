'use client'

import { useState, useEffect } from 'react'
import { useSocket } from '@/hooks/useSocket'
import { Bell, X, Check, Clock, AlertCircle, TrendingUp, DollarSign, User } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface NotificationItem {
  id: string
  type: 'auction_outbid' | 'auction_won' | 'auction_ended' | 'watchlist_auction' | 'payment_success' | 'payment_failed' | 'system' | 'message'
  title: string
  message: string
  isRead: boolean
  priority: 'low' | 'medium' | 'high'
  actionUrl?: string
  actionLabel?: string
  relatedItem?: {
    _id: string
    title: string
    type: 'auction' | 'app' | 'user'
    image?: string
  }
  createdAt: Date
}

interface NotificationCenterProps {
  initialNotifications?: NotificationItem[]
  onNotificationClick?: (notification: NotificationItem) => void
}

export function NotificationCenter({ 
  initialNotifications = [],
  onNotificationClick 
}: NotificationCenterProps) {
  const { 
    unreadNotifications, 
    markNotificationsRead,
    isConnected 
  } = useSocket()
  
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications)
  const [isOpen, setIsOpen] = useState(false)
  const [filter, setFilter] = useState<'all' | 'unread' | 'auction' | 'payment' | 'system'>('all')
  const [isLoading, setIsLoading] = useState(false)
  
  useEffect(() => {
    // Load notifications from API
    loadNotifications()
  }, [])
  
  const loadNotifications = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/notifications')
      if (response.ok) {
        const data = await response.json()
        setNotifications(data.notifications || [])
      }
    } catch (error) {
      console.error('Failed to load notifications:', error)
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleMarkAsRead = async (notificationIds: string[]) => {
    try {
      // Update local state immediately
      setNotifications(prev => 
        prev.map(n => 
          notificationIds.includes(n.id) 
            ? { ...n, isRead: true }
            : n
        )
      )
      
      // Update via socket
      markNotificationsRead(notificationIds)
      
      // Update via API
      await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds })
      })
    } catch (error) {
      console.error('Failed to mark notifications as read:', error)
    }
  }
  
  const handleMarkAllAsRead = () => {
    const unreadIds = notifications
      .filter(n => !n.isRead)
      .map(n => n.id)
    
    if (unreadIds.length > 0) {
      handleMarkAsRead(unreadIds)
    }
  }
  
  const handleNotificationClick = (notification: NotificationItem) => {
    if (!notification.isRead) {
      handleMarkAsRead([notification.id])
    }
    
    onNotificationClick?.(notification)
    
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl
    }
  }
  
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'auction_outbid':
      case 'auction_won':
      case 'auction_ended':
      case 'watchlist_auction':
        return <TrendingUp className="w-4 h-4" />
      case 'payment_success':
      case 'payment_failed':
        return <DollarSign className="w-4 h-4" />
      case 'message':
        return <User className="w-4 h-4" />
      case 'system':
        return <AlertCircle className="w-4 h-4" />
      default:
        return <Bell className="w-4 h-4" />
    }
  }
  
  const getNotificationColor = (type: string, priority: string) => {
    if (priority === 'high') return 'text-red-600 bg-red-50'
    
    switch (type) {
      case 'auction_won':
        return 'text-green-600 bg-green-50'
      case 'auction_outbid':
        return 'text-orange-600 bg-orange-50'
      case 'payment_success':
        return 'text-blue-600 bg-blue-50'
      case 'payment_failed':
        return 'text-red-600 bg-red-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }
  
  const filteredNotifications = notifications.filter(notification => {
    switch (filter) {
      case 'unread':
        return !notification.isRead
      case 'auction':
        return notification.type.includes('auction') || notification.type === 'watchlist_auction'
      case 'payment':
        return notification.type.includes('payment')
      case 'system':
        return notification.type === 'system'
      default:
        return true
    }
  })
  
  const unreadCount = notifications.filter(n => !n.isRead).length
  
  return (
    <div className="relative">
      {/* Notification Bell */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 px-1 min-w-[18px] h-[18px] text-xs"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>
      
      {/* Notification Panel */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">通知</h3>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                }`} />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            {/* Filters */}
            <div className="flex gap-2 mt-3">
              {[
                { key: 'all', label: '全部' },
                { key: 'unread', label: '未讀' },
                { key: 'auction', label: '拍賣' },
                { key: 'payment', label: '付款' },
                { key: 'system', label: '系統' }
              ].map(({ key, label }) => (
                <Button
                  key={key}
                  variant={filter === key ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setFilter(key as any)}
                  className="text-xs"
                >
                  {label}
                </Button>
              ))}
            </div>
            
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkAllAsRead}
                className="w-full mt-2"
              >
                <Check className="w-4 h-4 mr-2" />
                全部標為已讀
              </Button>
            )}
          </div>
          
          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-gray-500">
                載入中...
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">沒有通知</p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={cn(
                    "p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors",
                    !notification.isRead && "bg-blue-50"
                  )}
                >
                  <div className="flex gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                      getNotificationColor(notification.type, notification.priority)
                    )}>
                      {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h4 className={cn(
                          "text-sm font-medium truncate",
                          !notification.isRead ? "text-gray-900" : "text-gray-700"
                        )}>
                          {notification.title}
                        </h4>
                        {!notification.isRead && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 ml-2 mt-1" />
                        )}
                      </div>
                      
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                        {notification.message}
                      </p>
                      
                      {notification.relatedItem && (
                        <div className="flex items-center gap-2 mt-2">
                          {notification.relatedItem.image && (
                            <img 
                              src={notification.relatedItem.image}
                              alt={notification.relatedItem.title}
                              className="w-6 h-6 rounded object-cover"
                            />
                          )}
                          <span className="text-xs text-gray-500 truncate">
                            {notification.relatedItem.title}
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {formatDistanceToNow(new Date(notification.createdAt), { 
                            locale: zhTW, 
                            addSuffix: true 
                          })}
                        </div>
                        
                        {notification.actionLabel && (
                          <span className="text-xs text-blue-600 font-medium">
                            {notification.actionLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {/* Footer */}
          <div className="p-3 border-t border-gray-200 text-center">
            <Button variant="ghost" size="sm" className="text-xs">
              查看所有通知
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}