'use client'

import { useState, useEffect, useRef } from 'react'
import { useSocket, MessageData } from '@/hooks/useSocket'
import { useSession } from 'next-auth/react'
import { Send, User, Clock, CheckCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'

interface Conversation {
  userId: string
  username: string
  avatar?: string
  lastMessage?: MessageData
  unreadCount: number
}

interface MessageCenterProps {
  initialConversations?: Conversation[]
  selectedUserId?: string
}

export function MessageCenter({ 
  initialConversations = [], 
  selectedUserId 
}: MessageCenterProps) {
  const { data: session } = useSession()
  const { 
    sendMessage, 
    subscribeToMessages, 
    subscribeToTyping,
    startTyping,
    stopTyping,
    isConnected 
  } = useSocket()
  
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations)
  const [selectedConversation, setSelectedConversation] = useState<string | null>(selectedUserId || null)
  const [messages, setMessages] = useState<MessageData[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set())
  const [isSending, setIsSending] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout>()
  
  useEffect(() => {
    // Subscribe to incoming messages
    const unsubscribeMessages = subscribeToMessages?.((message) => {
      setMessages(prev => [...prev, message])
      
      // Update conversation list
      setConversations(prev => {
        const existingIndex = prev.findIndex(c => c.userId === message.from)
        if (existingIndex >= 0) {
          const updated = [...prev]
          updated[existingIndex] = {
            ...updated[existingIndex],
            lastMessage: message,
            unreadCount: message.from === selectedConversation ? 0 : updated[existingIndex].unreadCount + 1
          }
          return updated
        } else {
          // New conversation
          return [{
            userId: message.from,
            username: message.senderName || 'Unknown User',
            lastMessage: message,
            unreadCount: message.from === selectedConversation ? 0 : 1
          }, ...prev]
        }
      })
    })
    
    // Subscribe to typing indicators
    const unsubscribeTyping = subscribeToTyping?.(
      (data) => {
        setTypingUsers(prev => new Set([...prev, data.userId]))
      },
      (data) => {
        setTypingUsers(prev => {
          const updated = new Set(prev)
          updated.delete(data.userId)
          return updated
        })
      }
    )
    
    return () => {
      unsubscribeMessages?.()
      unsubscribeTyping?.()
    }
  }, [selectedConversation])
  
  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConversation || isSending) return
    
    setIsSending(true)
    try {
      sendMessage(selectedConversation, newMessage.trim())
      
      // Add message to local state immediately for better UX
      const messageData: MessageData = {
        from: session?.user?.id || '',
        to: selectedConversation,
        message: newMessage.trim(),
        type: 'text',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, messageData])
      setNewMessage('')
      
      // Stop typing indicator
      stopTyping(undefined, selectedConversation)
      setIsTyping(false)
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setIsSending(false)
    }
  }
  
  const handleTyping = (value: string) => {
    setNewMessage(value)
    
    if (!selectedConversation) return
    
    if (value.trim() && !isTyping) {
      setIsTyping(true)
      startTyping(undefined, selectedConversation)
    }
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }
    
    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false)
        stopTyping(undefined, selectedConversation)
      }
    }, 2000)
  }
  
  const selectConversation = (userId: string) => {
    setSelectedConversation(userId)
    setMessages([]) // Clear messages, in real app you'd load conversation history
    
    // Mark conversation as read
    setConversations(prev => 
      prev.map(c => 
        c.userId === userId 
          ? { ...c, unreadCount: 0 }
          : c
      )
    )
  }
  
  const getSelectedConversation = () => {
    return conversations.find(c => c.userId === selectedConversation)
  }
  
  return (
    <div className="flex h-96 bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Conversations List */}
      <div className="w-1/3 border-r border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">訊息</h3>
          <div className="flex items-center gap-2 mt-2">
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <span className="text-xs text-gray-600">
              {isConnected ? '已連接' : '連接中...'}
            </span>
          </div>
        </div>
        
        <div className="overflow-y-auto h-full">
          {conversations.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">尚無對話</p>
            </div>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation.userId}
                onClick={() => selectConversation(conversation.userId)}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                  selectedConversation === conversation.userId ? 'bg-blue-50 border-blue-200' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                    {conversation.avatar ? (
                      <img 
                        src={conversation.avatar} 
                        alt={conversation.username}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm text-gray-900 truncate">
                        {conversation.username}
                      </p>
                      {conversation.unreadCount > 0 && (
                        <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                          {conversation.unreadCount}
                        </span>
                      )}
                    </div>
                    {conversation.lastMessage && (
                      <p className="text-xs text-gray-600 truncate">
                        {conversation.lastMessage.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {getSelectedConversation()?.username}
                  </p>
                  {typingUsers.has(selectedConversation) && (
                    <p className="text-xs text-blue-600">正在輸入...</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => {
                const isOwn = message.from === session?.user?.id
                return (
                  <div
                    key={index}
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        isOwn
                          ? 'bg-blue-500 text-white'
                          : message.type === 'system'
                          ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                          : 'bg-gray-200 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{message.message}</p>
                      <div className={`flex items-center gap-1 mt-1 ${
                        isOwn ? 'justify-end' : 'justify-start'
                      }`}>
                        <Clock className="w-3 h-3 opacity-60" />
                        <span className="text-xs opacity-60">
                          {formatDistanceToNow(new Date(message.timestamp), { 
                            locale: zhTW, 
                            addSuffix: true 
                          })}
                        </span>
                        {isOwn && (
                          <CheckCheck className="w-3 h-3 opacity-60" />
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>
            
            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => handleTyping(e.target.value)}
                  placeholder="輸入訊息..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isSending}
                />
                <Button 
                  type="submit" 
                  disabled={!newMessage.trim() || isSending}
                  size="sm"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>選擇一個對話開始聊天</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}