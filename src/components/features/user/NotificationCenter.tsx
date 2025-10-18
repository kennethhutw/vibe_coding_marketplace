'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Pagination } from '@/components/common/Pagination'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { 
  Bell, 
  TrendingUp, 
  Trophy, 
  Heart, 
  DollarSign, 
  MessageCircle,
  AlertTriangle,
  Info,
  CheckCircle,
  X,
  MoreHorizontal
} from 'lucide-react'

interface Notification {
  _id: string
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
  readAt?: Date
}

interface NotificationCenterProps {
  limit?: number
  showHeader?: boolean
}

export function NotificationCenter({ limit, showHeader = true }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([])

  useEffect(() => {
    fetchNotifications()
  }, [currentPage, filter, limit])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        filter,
        ...(limit && { limit: limit.toString() })
      })
      
      const response = await fetch(`/api/user/notifications?${params}`)
      if (response.ok) {
        const data = await response.json()
        setNotifications(data.notifications)
        setTotalPages(data.totalPages)
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationIds: string[]) => {
    try {
      const response = await fetch('/api/user/notifications/mark-read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notificationIds })
      })
      
      if (response.ok) {
        setNotifications(prev => prev.map(notification => 
          notificationIds.includes(notification._id) 
            ? { ...notification, isRead: true, readAt: new Date() }
            : notification
        ))
      }
    } catch (error) {
      console.error('Failed to mark notifications as read:', error)
    }
  }

  const deleteNotifications = async (notificationIds: string[]) => {
    try {
      const response = await fetch('/api/user/notifications', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notificationIds })
      })
      
      if (response.ok) {
        setNotifications(prev => prev.filter(notification => 
          !notificationIds.includes(notification._id)
        ))
        setSelectedNotifications([])
      }
    } catch (error) {
      console.error('Failed to delete notifications:', error)
    }
  }

  const markAllAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.isRead).map(n => n._id)
    if (unreadIds.length > 0) {
      await markAsRead(unreadIds)
    }
  }

  const getNotificationIcon = (type: Notification['type'], priority: Notification['priority']) => {
    const iconClass = priority === 'high' ? 'text-red-500' : 
                     priority === 'medium' ? 'text-yellow-500' : 'text-blue-500'
    
    switch (type) {
      case 'auction_outbid':
        return <TrendingUp className={`h-5 w-5 ${iconClass}`} />
      case 'auction_won':
        return <Trophy className={`h-5 w-5 text-yellow-500`} />
      case 'auction_ended':
        return <Bell className={`h-5 w-5 ${iconClass}`} />
      case 'watchlist_auction':
        return <Heart className={`h-5 w-5 text-red-500`} />
      case 'payment_success':
        return <CheckCircle className={`h-5 w-5 text-green-500`} />
      case 'payment_failed':
        return <AlertTriangle className={`h-5 w-5 text-red-500`} />
      case 'message':
        return <MessageCircle className={`h-5 w-5 ${iconClass}`} />
      case 'system':
        return <Info className={`h-5 w-5 ${iconClass}`} />
      default:
        return <Bell className={`h-5 w-5 ${iconClass}`} />
    }
  }

  const getPriorityBadge = (priority: Notification['priority']) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">重要</Badge>
      case 'medium':
        return <Badge variant="warning">一般</Badge>
      case 'low':
        return <Badge variant="outline">低</Badge>
    }
  }

  const toggleSelection = (notificationId: string) => {
    setSelectedNotifications(prev => 
      prev.includes(notificationId)
        ? prev.filter(id => id !== notificationId)
        : [...prev, notificationId]
    )
  }

  const selectAll = () => {
    setSelectedNotifications(notifications.map(n => n._id))
  }

  const clearSelection = () => {
    setSelectedNotifications([])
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
          <h2 className="text-2xl font-bold text-gray-900">通知中心</h2>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              {(['all', 'unread', 'read'] as const).map((filterType) => (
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
                  {filterType === 'unread' && '未讀'}
                  {filterType === 'read' && '已讀'}
                </button>
              ))}
            </div>
            
            <Button
              size="sm"
              variant="outline"
              onClick={markAllAsRead}
              disabled={notifications.every(n => n.isRead)}
            >
              全部標為已讀
            </Button>
          </div>
        </div>
      )}

      {/* Bulk Actions */}
      {selectedNotifications.length > 0 && (
        <Card className="p-4 mb-4 bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-blue-700">
              已選擇 {selectedNotifications.length} 個通知
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => markAsRead(selectedNotifications)}
              >
                標為已讀
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => deleteNotifications(selectedNotifications)}
                className="text-red-600 hover:text-red-700"
              >
                刪除
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={clearSelection}
              >
                取消選擇
              </Button>
            </div>
          </div>
        </Card>
      )}

      {notifications.length === 0 ? (
        <Card className="p-8 text-center">
          <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">沒有通知</h3>
          <p className="text-gray-500">您的通知將會顯示在這裡</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {!limit && (
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedNotifications.length === notifications.length}
                  onChange={(e) => e.target.checked ? selectAll() : clearSelection()}
                  className="rounded"
                />
                <span className="text-sm text-gray-600">全選</span>
              </div>
            </div>
          )}

          {notifications.map((notification) => (
            <Card 
              key={notification._id} 
              className={`p-4 transition-colors ${
                !notification.isRead ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start gap-4">
                {!limit && (
                  <input
                    type="checkbox"
                    checked={selectedNotifications.includes(notification._id)}
                    onChange={() => toggleSelection(notification._id)}
                    className="mt-1 rounded"
                  />
                )}
                
                <div className="flex-shrink-0 mt-1">
                  {getNotificationIcon(notification.type, notification.priority)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={`font-medium ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                      {notification.title}
                    </h3>
                    {!notification.isRead && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                    {getPriorityBadge(notification.priority)}
                  </div>
                  
                  <p className="text-gray-600 mb-2">{notification.message}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(notification.createdAt), { 
                        locale: zhTW, 
                        addSuffix: true 
                      })}
                    </span>
                    
                    <div className="flex items-center gap-2">
                      {notification.actionUrl && notification.actionLabel && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (!notification.isRead) {
                              markAsRead([notification._id])
                            }
                            window.open(notification.actionUrl, '_blank')
                          }}
                        >
                          {notification.actionLabel}
                        </Button>
                      )}
                      
                      {!notification.isRead && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => markAsRead([notification._id])}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          標為已讀
                        </Button>
                      )}
                      
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteNotifications([notification._id])}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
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