import { AuctionManager } from './auction-manager'
import { WebSocketService } from './websocket-service'
import connectDB from './db'
import Auction from '@/models/Auction'

export class AuctionStatusUpdater {
  private static updateInterval: NodeJS.Timeout | null = null
  private static isRunning = false
  
  /**
   * Start the auction status updater
   */
  static start(intervalMs: number = 60000): void {
    if (this.isRunning) {
      console.log('Auction status updater is already running')
      return
    }
    
    console.log('Starting auction status updater...')
    this.isRunning = true
    
    // Run immediately
    this.updateAuctionStatuses()
    
    // Then run at intervals
    this.updateInterval = setInterval(() => {
      this.updateAuctionStatuses()
    }, intervalMs)
    
    // Also start WebSocket time updates
    WebSocketService.startTimeUpdates()
  }
  
  /**
   * Stop the auction status updater
   */
  static stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval)
      this.updateInterval = null
    }
    
    this.isRunning = false
    console.log('Auction status updater stopped')
  }
  
  /**
   * Update auction statuses
   */
  private static async updateAuctionStatuses(): Promise<void> {
    try {
      await connectDB()
      
      const now = new Date()
      
      // Find auctions that need status updates
      const [pendingToActive, activeToEnded] = await Promise.all([
        // Pending auctions that should become active
        Auction.find({
          status: 'pending',
          startTime: { $lte: now }
        }).lean(),
        
        // Active auctions that should end
        Auction.find({
          status: 'active',
          endTime: { $lte: now }
        }).lean()
      ])
      
      // Activate pending auctions
      if (pendingToActive.length > 0) {
        await this.activateAuctions(pendingToActive)
      }
      
      // End active auctions
      if (activeToEnded.length > 0) {
        await this.endAuctions(activeToEnded)
      }
      
      // Send time warnings for auctions ending soon
      await this.sendTimeWarnings()
      
    } catch (error) {
      console.error('Failed to update auction statuses:', error)
    }
  }
  
  /**
   * Activate pending auctions
   */
  private static async activateAuctions(auctions: any[]): Promise<void> {
    const auctionIds = auctions.map(a => a._id)
    
    await Auction.updateMany(
      { _id: { $in: auctionIds } },
      { $set: { status: 'active' } }
    )
    
    console.log(`Activated ${auctions.length} auctions`)
    
    // Broadcast status updates
    for (const auction of auctions) {
      WebSocketService.broadcastAuctionUpdate({
        auctionId: auction._id.toString(),
        type: 'status_change',
        data: { 
          status: 'active',
          message: 'Auction is now active!'
        },
        timestamp: new Date()
      })
    }
  }
  
  /**
   * End active auctions
   */
  private static async endAuctions(auctions: any[]): Promise<void> {
    for (const auction of auctions) {
      try {
        await AuctionManager.endAuction(auction._id.toString())
        
        // Broadcast auction end
        WebSocketService.broadcastAuctionEnd(auction._id.toString(), {
          status: 'ended',
          finalBid: auction.currentBid,
          bidCount: auction.bidCount,
          hasWinner: auction.bids && auction.bids.length > 0
        })
        
        console.log(`Ended auction ${auction._id}`)
      } catch (error) {
        console.error(`Failed to end auction ${auction._id}:`, error)
      }
    }
  }
  
  /**
   * Send time warnings for auctions ending soon
   */
  private static async sendTimeWarnings(): Promise<void> {
    const now = new Date()
    const in1Hour = new Date(now.getTime() + 60 * 60 * 1000)
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    
    // Find auctions ending in 1 hour or 24 hours
    const endingSoonAuctions = await Auction.find({
      status: 'active',
      endTime: { $gte: now, $lte: in24Hours }
    })
    .populate('creator', 'email displayName')
    .populate('bids.bidder', 'email displayName')
    .lean()
    
    for (const auction of endingSoonAuctions) {
      const timeRemaining = new Date(auction.endTime).getTime() - now.getTime()
      const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60))
      
      // Send warnings at 24 hours, 1 hour, and 10 minutes
      if (
        (hoursRemaining === 24) ||
        (hoursRemaining === 1) ||
        (timeRemaining <= 10 * 60 * 1000 && timeRemaining > 9 * 60 * 1000)
      ) {
        await this.sendEndingWarnings(auction, timeRemaining)
      }
    }
  }
  
  /**
   * Send ending warnings to relevant users
   */
  private static async sendEndingWarnings(auction: any, timeRemaining: number): Promise<void> {
    const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60))
    const minutesRemaining = Math.floor(timeRemaining / (1000 * 60))
    
    let timeText = ''
    if (hoursRemaining >= 1) {
      timeText = `${hoursRemaining} hour${hoursRemaining > 1 ? 's' : ''}`
    } else {
      timeText = `${minutesRemaining} minute${minutesRemaining > 1 ? 's' : ''}`
    }
    
    // Notify all bidders
    const uniqueBidders = [...new Set(auction.bids.map((bid: any) => bid.bidder._id.toString()))]
    
    for (const bidderId of uniqueBidders) {
      WebSocketService.sendUserNotification(bidderId, {
        type: 'auction_ending_soon',
        title: 'Auction Ending Soon!',
        message: `The auction for "${auction.title}" ends in ${timeText}`,
        actionUrl: `/auctions/${auction._id}`,
        timestamp: new Date()
      })
    }
    
    // Notify creator
    WebSocketService.sendUserNotification(auction.creator._id.toString(), {
      type: 'auction_ending_soon',
      title: 'Your Auction is Ending Soon',
      message: `Your auction "${auction.title}" ends in ${timeText}`,
      actionUrl: `/auctions/${auction._id}`,
      timestamp: new Date()
    })
  }
  
  /**
   * Get auction statistics
   */
  static async getStats(): Promise<{
    totalActive: number
    totalPending: number
    endingIn1Hour: number
    endingIn24Hours: number
  }> {
    await connectDB()
    
    const now = new Date()
    const in1Hour = new Date(now.getTime() + 60 * 60 * 1000)
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    
    const [totalActive, totalPending, endingIn1Hour, endingIn24Hours] = await Promise.all([
      Auction.countDocuments({ status: 'active' }),
      Auction.countDocuments({ status: 'pending' }),
      Auction.countDocuments({
        status: 'active',
        endTime: { $gte: now, $lte: in1Hour }
      }),
      Auction.countDocuments({
        status: 'active',
        endTime: { $gte: now, $lte: in24Hours }
      })
    ])
    
    return {
      totalActive,
      totalPending,
      endingIn1Hour,
      endingIn24Hours
    }
  }
  
  /**
   * Force update all auction statuses (for manual trigger)
   */
  static async forceUpdate(): Promise<void> {
    console.log('Force updating auction statuses...')
    await this.updateAuctionStatuses()
  }
}