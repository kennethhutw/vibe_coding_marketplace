'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useSocket } from '@/hooks/useSocket'
import { useRealTimeNotifications } from '@/hooks/useRealTimeNotifications'
import { useSession } from 'next-auth/react'
import { useToastHelpers } from '@/hooks/useToastHelpers'

interface RealTimeCommunicationContextType {
  // Socket connection
  isConnected: boolean
  
  // Notifications
  unreadNotifications: number
  showToastNotification: (notification: any) => void
  
  // Auction updates
  subscribeToAuction: (auctionId: string) => void
  unsubscribeFromAuction: (auctionId: string) => void
  
  // Messaging
  sendMessage: (to: string, message: string) => void
  
  // System status
  onlineUsers: number
}

const RealTimeCommunicationContext = createContext<RealTimeCommunicationContextType | null>(null)

export function useRealTimeCommunication() {
  const context = useContext(RealTimeCommunicationContext)
  if (!context) {
    throw new Error('useRealTimeCommunication must be used within RealTimeCommunicationProvider')
  }
  return context
}

interface RealTimeCommunicationProviderProps {
  children: React.ReactNode
}

export function RealTimeCommunicationProvider({ children }: RealTimeCommunicationProviderProps) {
  const { data: session } = useSession()
  const {
    isConnected,
    unreadNotifications,
    onlineUsers,
    joinAuction,
    leaveAuction,
    sendMessage,
    subscribeToAuctionUpdates,
    subscribeToMessages,
    subscribeToTyping
  } = useSocket()
  
  const {
    showToastNotification
  } = useRealTimeNotifications()
  
  const {
    showMessageReceived,
    showInfo,
    showConnectionStatus
  } = useToastHelpers()
  
  const [subscribedAuctions, setSubscribedAuctions] = useState<Set<string>>(new Set())
  
  useEffect(() => {
    if (!session?.user || !isConnected) return
    
    // Subscribe to real-time messages
    const unsubscribeMessages = subscribeToMessages?.((message) => {
      // Show toast for new messages
      showMessageReceived(message.senderName || '未知用戶')
    })
    
    // Subscribe to auction updates
    const unsubscribeAuctions = subscribeToAuctionUpdates?.((update) => {
      switch (update.type) {
        case 'bid_placed':
          if (subscribedAuctions.has(update.auctionId)) {
            showInfo({
              title: '💰 新出價',
              message: `$${update.data.amount?.toLocaleString()}`,
              duration: 2000
            })
          }
          break
          
        case 'auction_ended':
          if (subscribedAuctions.has(update.auctionId)) {
            showInfo({
              title: '🏁 拍賣結束',
              duration: 4000
            })
          }
          break
          
        case 'time_update':
          // Don't show toast for time updates to avoid spam
          break
      }
    })
    
    // Subscribe to typing indicators
    const unsubscribeTyping = subscribeToTyping?.(
      (data) => {
        // Handle typing start - could show indicator in UI
        console.log(`${data.username} is typing...`)
      },
      (data) => {
        // Handle typing stop
        console.log(`${data.userId} stopped typing`)
      }
    )
    
    return () => {
      unsubscribeMessages?.()
      unsubscribeAuctions?.()
      unsubscribeTyping?.()
    }
  }, [session?.user, isConnected, subscribedAuctions])
  
  const subscribeToAuction = (auctionId: string) => {
    if (!subscribedAuctions.has(auctionId)) {
      joinAuction(auctionId)
      setSubscribedAuctions(prev => new Set([...prev, auctionId]))
    }
  }
  
  const unsubscribeFromAuction = (auctionId: string) => {
    if (subscribedAuctions.has(auctionId)) {
      leaveAuction(auctionId)
      setSubscribedAuctions(prev => {
        const updated = new Set(prev)
        updated.delete(auctionId)
        return updated
      })
    }
  }
  
  // Show connection status changes
  useEffect(() => {
    if (session?.user) {
      showConnectionStatus(isConnected)
    }
  }, [isConnected, session?.user])
  
  const contextValue: RealTimeCommunicationContextType = {
    isConnected,
    unreadNotifications,
    showToastNotification,
    subscribeToAuction,
    unsubscribeFromAuction,
    sendMessage,
    onlineUsers
  }
  
  return (
    <RealTimeCommunicationContext.Provider value={contextValue}>
      {children}
      
      {/* Connection Status Indicator */}
      {session?.user && (
        <div className="fixed bottom-4 left-4 z-50">
          <div className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
            isConnected 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <span>
              {isConnected ? '已連接' : '連接中...'}
            </span>
            {isConnected && onlineUsers > 0 && (
              <span className="text-xs opacity-75">
                ({onlineUsers} 人在線)
              </span>
            )}
          </div>
        </div>
      )}
    </RealTimeCommunicationContext.Provider>
  )
}