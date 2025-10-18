import connectDB from './db'
import Auction from '@/models/Auction'
import User from '@/models/User'
import { NotificationService } from './notification-service'

export class AuctionManager {
  /**
   * Update auction statuses based on current time
   */
  static async updateAuctionStatuses(): Promise<void> {
    await connectDB()
    
    const now = new Date()
    
    // Activate pending auctions that should start
    await Auction.updateMany(
      {
        status: 'pending',
        startTime: { $lte: now }
      },
      {
        $set: { status: 'active' }
      }
    )
    
    // End active auctions that have passed their end time
    const endedAuctions = await Auction.find({
      status: 'active',
      endTime: { $lte: now }
    }).populate('bids.bidder', 'email username displayName')
    
    for (const auction of endedAuctions) {
      await this.endAuction(auction._id.toString())
    }
  }
  
  /**
   * End an auction and determine the winner
   */
  static async endAuction(auctionId: string): Promise<void> {
    await connectDB()
    
    const auction = await Auction.findById(auctionId)
      .populate('bids.bidder', 'email username displayName')
      .populate('creator', 'email username displayName')
    
    if (!auction || auction.status !== 'active') {
      return
    }
    
    // Determine winner (highest bidder)
    let winner = null
    let winningBid = null
    
    if (auction.bids.length > 0) {
      // Sort bids by amount (highest first) and timestamp (latest first for ties)
      const sortedBids = auction.bids.sort((a, b) => {
        if (a.amount !== b.amount) {
          return b.amount - a.amount
        }
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      })
      
      winningBid = sortedBids[0]
      
      // Check if winning bid meets reserve price (if set)
      if (!auction.reservePrice || winningBid.amount >= auction.reservePrice) {
        winner = winningBid.bidder
      }
    }
    
    // Update auction status
    auction.status = 'ended'
    auction.winner = winner?._id
    
    if (winner) {
      auction.paymentStatus = 'pending'
      auction.transferStatus = 'pending'
    }
    
    await auction.save()
    
    // Send notifications (implement notification system separately)
    await this.sendAuctionEndNotifications(auction, winner, winningBid)
  }
  
  /**
   * Send notifications when auction ends
   */
  private static async sendAuctionEndNotifications(
    auction: any,
    winner: any,
    winningBid: any
  ): Promise<void> {
    // This would integrate with your notification system
    // For now, we'll just log the events
    
    if (winner) {
      console.log(`Auction ${auction._id} won by ${winner.username} with bid $${winningBid.amount}`)
      
      // TODO: Send email to winner
      // TODO: Send email to creator
      // TODO: Create in-app notifications
    } else {
      console.log(`Auction ${auction._id} ended with no winner (reserve not met or no bids)`)
      
      // TODO: Send email to creator about unsuccessful auction
    }
    
    // TODO: Send notifications to all bidders about auction end
  }
  
  /**
   * Enhanced notification system for auction events
   */
  static async sendEnhancedAuctionEndNotifications(
    auction: any,
    winner: any,
    winningBid: any
  ): Promise<void> {
    try {
      if (winner && winningBid) {
        // Notify winner
        await NotificationService.sendAuctionWonNotification(
          auction._id.toString(),
          winner._id.toString(),
          winningBid.amount
        )
        
        // Notify creator about successful sale
        await NotificationService.sendAuctionEndedNotification(
          auction._id.toString(),
          auction.creator._id.toString(),
          true,
          winningBid.amount
        )
      } else {
        // Notify creator about unsuccessful auction
        await NotificationService.sendAuctionEndedNotification(
          auction._id.toString(),
          auction.creator._id.toString(),
          false
        )
      }
      
      // Notify all other bidders that auction has ended
      const otherBidders = auction.bids
        .filter((bid: any) => bid.bidder._id.toString() !== winner?._id?.toString())
        .map((bid: any) => bid.bidder._id.toString())
      
      // Remove duplicates
      const uniqueBidders = [...new Set(otherBidders)]
      
      const notifications = uniqueBidders.map(bidderId => ({
        userId: bidderId,
        type: 'auction_ended' as const,
        title: '拍賣已結束',
        message: `「${auction.app?.title || auction.title}」的拍賣已結束`,
        actionUrl: `/auctions/${auction._id}`,
        metadata: {
          auctionId: auction._id.toString(),
          appTitle: auction.app?.title || auction.title,
          hasWinner: !!winner
        }
      }))
      
      if (notifications.length > 0) {
        await NotificationService.sendBulkNotifications(notifications)
      }
      
    } catch (error) {
      console.error('Failed to send auction end notifications:', error)
    }
  }
  
  /**
   * Send bid notifications
   */
  static async sendBidNotifications(
    auctionId: string,
    newBid: any,
    previousHighestBidder?: any
  ): Promise<void> {
    try {
      const auction = await Auction.findById(auctionId)
        .populate('creator', 'displayName')
        .populate('app', 'title')
        .lean()
      
      if (!auction) return
      
      // Notify auction creator about new bid
      await NotificationService.sendBidPlacedNotification(
        auctionId,
        auction.creator._id.toString(),
        newBid.amount,
        newBid.bidder.displayName || newBid.bidder.username
      )
      
      // Notify previous highest bidder that they've been outbid
      if (previousHighestBidder && previousHighestBidder._id.toString() !== newBid.bidder._id.toString()) {
        await NotificationService.sendOutbidNotification(
          auctionId,
          previousHighestBidder._id.toString(),
          newBid.amount
        )
      }
      
    } catch (error) {
      console.error('Failed to send bid notifications:', error)
    }
  }
  
  /**
   * Validate bid placement
   */
  static async validateBid(auctionId: string, bidderId: string, amount: number): Promise<{
    valid: boolean
    error?: string
  }> {
    await connectDB()
    
    const auction = await Auction.findById(auctionId)
    if (!auction) {
      return { valid: false, error: 'Auction not found' }
    }
    
    const now = new Date()
    
    // Check auction status
    if (auction.status !== 'active') {
      return { valid: false, error: 'Auction is not active' }
    }
    
    // Check timing
    if (now < auction.startTime) {
      return { valid: false, error: 'Auction has not started yet' }
    }
    
    if (now >= auction.endTime) {
      return { valid: false, error: 'Auction has ended' }
    }
    
    // Check if bidder is the creator
    if (auction.creator.toString() === bidderId) {
      return { valid: false, error: 'Cannot bid on your own auction' }
    }
    
    // Check minimum bid amount
    const minimumBid = Math.max(auction.currentBid + 1, auction.startingPrice)
    if (amount < minimumBid) {
      return { valid: false, error: `Bid must be at least $${minimumBid}` }
    }
    
    // Check if user already has the highest bid
    if (auction.bids.length > 0) {
      const highestBid = auction.bids.reduce((max, bid) => 
        bid.amount > max.amount ? bid : max
      )
      
      if (highestBid.bidder.toString() === bidderId) {
        return { valid: false, error: 'You already have the highest bid' }
      }
    }
    
    return { valid: true }
  }
  
  /**
   * Get auction statistics
   */
  static async getAuctionStats(): Promise<{
    total: number
    active: number
    pending: number
    ended: number
    totalBids: number
    totalValue: number
  }> {
    await connectDB()
    
    const [stats] = await Auction.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: {
            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          ended: {
            $sum: { $cond: [{ $eq: ['$status', 'ended'] }, 1, 0] }
          },
          totalBids: { $sum: '$bidCount' },
          totalValue: { $sum: '$currentBid' }
        }
      }
    ])
    
    return stats || {
      total: 0,
      active: 0,
      pending: 0,
      ended: 0,
      totalBids: 0,
      totalValue: 0
    }
  }
  
  /**
   * Get trending auctions (most active in last 24 hours)
   */
  static async getTrendingAuctions(limit: number = 10): Promise<any[]> {
    await connectDB()
    
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    
    return await Auction.find({
      status: 'active',
      'bids.timestamp': { $gte: yesterday }
    })
    .populate('app', 'title category media.logo')
    .populate('creator', 'username displayName avatar')
    .sort({ bidCount: -1, currentBid: -1 })
    .limit(limit)
    .lean()
  }
  
  /**
   * Get ending soon auctions
   */
  static async getEndingSoonAuctions(limit: number = 10): Promise<any[]> {
    await connectDB()
    
    const now = new Date()
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    
    return await Auction.find({
      status: 'active',
      endTime: { $gte: now, $lte: in24Hours }
    })
    .populate('app', 'title category media.logo')
    .populate('creator', 'username displayName avatar')
    .sort({ endTime: 1 })
    .limit(limit)
    .lean()
  }
  
  /**
   * Get user's auction activity
   */
  static async getUserAuctionActivity(userId: string): Promise<{
    created: any[]
    bidding: any[]
    won: any[]
    watching: any[]
  }> {
    await connectDB()
    
    const [created, bidding, won] = await Promise.all([
      // Auctions created by user
      Auction.find({ creator: userId })
        .populate('app', 'title category media.logo')
        .sort({ createdAt: -1 })
        .lean(),
      
      // Auctions user has bid on
      Auction.find({ 'bids.bidder': userId })
        .populate('app', 'title category media.logo')
        .populate('creator', 'username displayName')
        .sort({ updatedAt: -1 })
        .lean(),
      
      // Auctions user has won
      Auction.find({ winner: userId })
        .populate('app', 'title category media.logo')
        .populate('creator', 'username displayName')
        .sort({ updatedAt: -1 })
        .lean()
    ])
    
    return {
      created,
      bidding,
      won,
      watching: [] // TODO: Implement watchlist functionality
    }
  }
}