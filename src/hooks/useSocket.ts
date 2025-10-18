import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { useSession } from 'next-auth/react'
import { useToastHelpers } from './useToastHelpers'

export interface AuctionUpdate {
  auctionId: string
  type: 'bid_placed' | 'auction_ended' | 'time_update' | 'status_change' | 'auction_started'
  data: any
  timestamp: Date
}

export interface NotificationData {
  id: string
  type: string
  title: string
  message: string
  actionUrl?: string
  createdAt: Date
}

export interface MessageData {
  from: string
  to: string
  message: string
  type: 'text' | 'system'
  timestamp: Date
  senderName?: string
}

export function useSocket() {
  const { data: session } = useSession()
  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [onlineUsers, setOnlineUsers] = useState(0)
  const { showNotificationReceived, showError, showConnectionStatus } = useToastHelpers()
  
  useEffect(() => {
    if (!session?.user) return
    
    // Initialize socket connection
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || '', {
      path: '/api/socket',
      transports: ['websocket', 'polling']
    })
    
    socketRef.current = socket
    
    // Connection events
    socket.on('connect', () => {
      setIsConnected(true)
      console.log('Socket connected')
      
      // Authenticate with user ID
      socket.emit('authenticate', session.user.id)
    })
    
    socket.on('disconnect', () => {
      setIsConnected(false)
      console.log('Socket disconnected')
    })
    
    socket.on('authenticated', (data) => {
      console.log('Socket authenticated:', data.user.username)
    })
    
    socket.on('auth_error', (error) => {
      console.error('Socket auth error:', error.message)
      showError('連接認證失敗')
    })
    
    // Notification events
    socket.on('notification', (notification: NotificationData) => {
      showNotificationReceived(notification.title, notification.message)
      
      // Update unread count
      setUnreadNotifications(prev => prev + 1)
    })
    
    socket.on('unread_notifications', (data) => {
      setUnreadNotifications(data.count)
    })
    
    // System messages
    socket.on('system_message', (message: MessageData) => {
      showNotificationReceived('🔔 系統訊息', message.message)
    })
    
    // Error handling
    socket.on('error', (error) => {
      console.error('Socket error:', error)
      showError(error.message || '連接發生錯誤')
    })
    
    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [session?.user])
  
  // Join auction room
  const joinAuction = (auctionId: string) => {
    if (socketRef.current) {
      socketRef.current.emit('join_auction', auctionId)
    }
  }
  
  // Leave auction room
  const leaveAuction = (auctionId: string) => {
    if (socketRef.current) {
      socketRef.current.emit('leave_auction', auctionId)
    }
  }
  
  // Join user dashboard
  const joinDashboard = () => {
    if (socketRef.current) {
      socketRef.current.emit('join_dashboard')
    }
  }
  
  // Send private message
  const sendMessage = (to: string, message: string) => {
    if (socketRef.current) {
      socketRef.current.emit('send_message', { to, message })
    }
  }
  
  // Mark notifications as read
  const markNotificationsRead = (notificationIds: string[]) => {
    if (socketRef.current) {
      socketRef.current.emit('mark_notifications_read', notificationIds)
    }
  }
  
  // Typing indicators
  const startTyping = (auctionId?: string, userId?: string) => {
    if (socketRef.current) {
      socketRef.current.emit('typing_start', { auctionId, userId })
    }
  }
  
  const stopTyping = (auctionId?: string, userId?: string) => {
    if (socketRef.current) {
      socketRef.current.emit('typing_stop', { auctionId, userId })
    }
  }
  
  // Subscribe to auction updates
  const subscribeToAuctionUpdates = (callback: (update: AuctionUpdate) => void) => {
    if (socketRef.current) {
      socketRef.current.on('auction_update', callback)
      return () => socketRef.current?.off('auction_update', callback)
    }
  }
  
  // Subscribe to auction state
  const subscribeToAuctionState = (callback: (state: any) => void) => {
    if (socketRef.current) {
      socketRef.current.on('auction_state', callback)
      return () => socketRef.current?.off('auction_state', callback)
    }
  }
  
  // Subscribe to messages
  const subscribeToMessages = (callback: (message: MessageData) => void) => {
    if (socketRef.current) {
      socketRef.current.on('new_message', callback)
      return () => socketRef.current?.off('new_message', callback)
    }
  }
  
  // Subscribe to typing indicators
  const subscribeToTyping = (
    onTypingStart: (data: { userId: string, username: string }) => void,
    onTypingStop: (data: { userId: string }) => void
  ) => {
    if (socketRef.current) {
      socketRef.current.on('user_typing', onTypingStart)
      socketRef.current.on('user_stopped_typing', onTypingStop)
      
      return () => {
        socketRef.current?.off('user_typing', onTypingStart)
        socketRef.current?.off('user_stopped_typing', onTypingStop)
      }
    }
  }
  
  return {
    socket: socketRef.current,
    isConnected,
    unreadNotifications,
    onlineUsers,
    joinAuction,
    leaveAuction,
    joinDashboard,
    sendMessage,
    markNotificationsRead,
    startTyping,
    stopTyping,
    subscribeToAuctionUpdates,
    subscribeToAuctionState,
    subscribeToMessages,
    subscribeToTyping
  }
}