import { useEffect, useState } from 'react'
import { useSocket } from './useSocket'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'

export interface RealTimeNotification {
  id: string
  type: string
  title: string
  message: string
  actionUrl?: string
  createdAt: Date
  priority?: 'low' | 'medium' | 'high'
}

export function useRealTimeNotifications() {
  const { data: session } = useSession()
  const { 
    isConnected, 
    unreadNotifications,
    markNotificationsRead 
  } = useSocket()
  
  const [notifications, setNotifications] = useState<RealTimeNotification[]>([])
  const [isLoading, setIsLoading] = useState(false)
  
  useEffect(() => {
    if (!session?.user || !isConnected) return
    
    // Load initial notifications
    loadNotifications()
  }, [session?.user, isConnected])
  
  const loadNotifications = async () => {
    if (!session?.user) return
    
    setIsLoading(true)
    try {
      const response = await fetch('/api/notifications?limit=50')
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
  
  const markAsRead = async (notificationIds: string[]) => {
    try {
      // Update local state immediately
      setNotifications(prev => 
        prev.map(n => 
          notificationIds.includes(n.id) 
            ? { ...n, isRead: true }
            : n
        )
      )
      
      // Update via socket and API
      markNotificationsRead(notificationIds)
      
      await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds })
      })
    } catch (error) {
      console.error('Failed to mark notifications as read:', error)
    }
  }
  
  const markAllAsRead = async () => {
    try {
      const unreadIds = notifications
        .filter((n: any) => !n.isRead)
        .map(n => n.id)
      
      if (unreadIds.length > 0) {
        await markAsRead(unreadIds)
      }
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
    }
  }
  
  const deleteNotification = async (notificationId: string) => {
    try {
      setNotifications(prev => prev.filter(n => n.id !== notificationId))
      
      await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE'
      })
    } catch (error) {
      console.error('Failed to delete notification:', error)
    }
  }
  
  const showToastNotification = (notification: RealTimeNotification) => {
    const toastOptions = {
      duration: 5000,
      position: 'top-right' as const,
      style: {
        background: notification.priority === 'high' ? '#fee2e2' : '#f3f4f6',
        color: notification.priority === 'high' ? '#dc2626' : '#374151',
        border: notification.priority === 'high' ? '1px solid #fca5a5' : '1px solid #d1d5db'
      }
    }
    
    switch (notification.type) {
      case 'auction_won':
        toast.success(notification.title, {
          ...toastOptions,
          icon: '🎉',
          style: { background: '#dcfce7', color: '#166534', border: '1px solid #86efac' }
        })
        break
        
      case 'auction_outbid':
        toast.error(notification.title, {
          ...toastOptions,
          icon: '⚡',
          style: { background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d' }
        })
        break
        
      case 'payment_success':
        toast.success(notification.title, {
          ...toastOptions,
          icon: '💳'
        })
        break
        
      case 'payment_failed':
        toast.error(notification.title, {
          ...toastOptions,
          icon: '❌'
        })
        break
        
      case 'system':
        toast(notification.title, {
          ...toastOptions,
          icon: '🔔'
        })
        break
        
      default:
        toast(notification.title, toastOptions)
    }
  }
  
  const getNotificationsByType = (type: string) => {
    return notifications.filter(n => n.type === type)
  }
  
  const getUnreadNotifications = () => {
    return notifications.filter((n: any) => !n.isRead)
  }
  
  const getNotificationsByPriority = (priority: 'low' | 'medium' | 'high') => {
    return notifications.filter(n => n.priority === priority)
  }
  
  return {
    notifications,
    unreadNotifications,
    isLoading,
    isConnected,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    showToastNotification,
    getNotificationsByType,
    getUnreadNotifications,
    getNotificationsByPriority
  }
}