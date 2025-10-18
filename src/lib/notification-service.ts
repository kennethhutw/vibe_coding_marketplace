import connectDB from './db'
import User from '@/models/User'
import Auction from '@/models/Auction'
import Notification from '@/models/Notification'
import { SocketServer } from './socket-server'
import { EmailService } from './email-service'

export interface NotificationData {
  userId: string
  type: 'auction_won' | 'auction_outbid' | 'auction_ended' | 'auction_started' | 'bid_placed' | 'payment_success' | 'payment_failed' | 'system' | 'message'
  title: string
  message: string
  actionUrl?: string
  actionLabel?: string
  priority?: 'low' | 'medium' | 'high'
  relatedItem?: {
    _id: string
    title: string
    type: 'auction' | 'app' | 'user'
    image?: string
  }
  metadata?: Record<string, any>
  sendEmail?: boolean
  sendPush?: boolean
}

export class NotificationService {
  /**
   * Send notification to user
   */
  static async sendNotification(data: NotificationData): Promise<void> {
    await connectDB()
    
    try {
      // 1. Store notification in database
      const notification = new Notification({
        user: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        priority: data.priority || 'medium',
        actionUrl: data.actionUrl,
        actionLabel: data.actionLabel,
        relatedItem: data.relatedItem
      })
      
      await notification.save()
      
      // 2. Send real-time notification via WebSocket
      SocketServer.sendUserNotification(data.userId, {
        id: notification._id.toString(),
        type: data.type,
        title: data.title,
        message: data.message,
        actionUrl: data.actionUrl,
        createdAt: notification.createdAt
      })
      
      // 3. Send email notification if enabled
      if (data.sendEmail !== false) {
        const user = await User.findById(data.userId).lean()
        if (user?.preferences?.notifications?.email !== false) {
          await EmailService.sendNotificationEmail(user.email, {
            title: data.title,
            message: data.message,
            actionUrl: data.actionUrl,
            actionLabel: data.actionLabel || '查看詳情',
            type: data.type
          })
        }
      }
      
      // 4. Send push notification if enabled (placeholder for future implementation)
      if (data.sendPush !== false) {
        // TODO: Implement push notifications with Firebase Cloud Messaging
        console.log(`Push notification would be sent to user ${data.userId}`)
      }
      
      console.log(`Notification sent to user ${data.userId}:`, {
        type: data.type,
        title: data.title,
        message: data.message
      })
      
    } catch (error) {
      console.error('Failed to send notification:', error)
      throw error
    }
  }
  
  /**
   * Send auction won notification
   */
  static async sendAuctionWonNotification(
    auctionId: string,
    winnerId: string,
    winningBid: number
  ): Promise<void> {
    await connectDB()
    
    const auction = await Auction.findById(auctionId)
      .populate('app', 'title')
      .lean()
    
    if (!auction) return
    
    await this.sendNotification({
      userId: winnerId,
      type: 'auction_won',
      title: '恭喜！您贏得了拍賣',
      message: `您以 $${winningBid} 贏得了「${auction.app?.title}」的拍賣`,
      actionUrl: `/auctions/${auctionId}`,
      metadata: {
        auctionId,
        appTitle: auction.app?.title,
        winningBid
      }
    })
  }
  
  /**
   * Send auction ended notification to creator
   */
  static async sendAuctionEndedNotification(
    auctionId: string,
    creatorId: string,
    hasWinner: boolean,
    finalBid?: number
  ): Promise<void> {
    await connectDB()
    
    const auction = await Auction.findById(auctionId)
      .populate('app', 'title')
      .lean()
    
    if (!auction) return
    
    const title = hasWinner ? '拍賣成功結束' : '拍賣結束'
    const message = hasWinner 
      ? `您的「${auction.app?.title}」拍賣以 $${finalBid} 成功售出`
      : `您的「${auction.app?.title}」拍賣已結束，但未達到保留價格`
    
    await this.sendNotification({
      userId: creatorId,
      type: 'auction_ended',
      title,
      message,
      actionUrl: `/auctions/${auctionId}`,
      metadata: {
        auctionId,
        appTitle: auction.app?.title,
        hasWinner,
        finalBid
      }
    })
  }
  
  /**
   * Send outbid notification
   */
  static async sendOutbidNotification(
    auctionId: string,
    outbidUserId: string,
    newHighestBid: number
  ): Promise<void> {
    await connectDB()
    
    const auction = await Auction.findById(auctionId)
      .populate('app', 'title')
      .lean()
    
    if (!auction) return
    
    await this.sendNotification({
      userId: outbidUserId,
      type: 'auction_outbid',
      title: '您被超越了！',
      message: `有人在「${auction.app?.title}」拍賣中出價 $${newHighestBid}，超越了您的出價`,
      actionUrl: `/auctions/${auctionId}`,
      metadata: {
        auctionId,
        appTitle: auction.app?.title,
        newHighestBid
      }
    })
  }
  
  /**
   * Send bid placed notification to auction creator
   */
  static async sendBidPlacedNotification(
    auctionId: string,
    creatorId: string,
    bidAmount: number,
    bidderName: string
  ): Promise<void> {
    await connectDB()
    
    const auction = await Auction.findById(auctionId)
      .populate('app', 'title')
      .lean()
    
    if (!auction) return
    
    await this.sendNotification({
      userId: creatorId,
      type: 'bid_placed',
      title: '新的出價！',
      message: `${bidderName} 在您的「${auction.app?.title}」拍賣中出價 $${bidAmount}`,
      actionUrl: `/auctions/${auctionId}`,
      metadata: {
        auctionId,
        appTitle: auction.app?.title,
        bidAmount,
        bidderName
      }
    })
  }
  
  /**
   * Send auction started notification to followers
   */
  static async sendAuctionStartedNotification(
    auctionId: string,
    creatorId: string
  ): Promise<void> {
    await connectDB()
    
    const auction = await Auction.findById(auctionId)
      .populate('app', 'title')
      .populate('creator', 'displayName')
      .lean()
    
    if (!auction) return
    
    // TODO: Get creator's followers and send notifications
    // This would require implementing a follower system
    
    console.log(`Auction started notification for ${auction.app?.title} by ${auction.creator?.displayName}`)
  }
  
  /**
   * Send bulk notifications
   */
  static async sendBulkNotifications(notifications: NotificationData[]): Promise<void> {
    const promises = notifications.map(notification => 
      this.sendNotification(notification)
    )
    
    await Promise.allSettled(promises)
  }
}