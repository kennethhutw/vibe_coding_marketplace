import { Server as SocketIOServer } from 'socket.io'
import { Server as HTTPServer } from 'http'
import { NextApiRequest } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from './auth'

export interface AuctionUpdate {
  auctionId: string
  type: 'bid_placed' | 'auction_ended' | 'time_update' | 'status_change'
  data: any
  timestamp: Date
}

export class WebSocketService {
  private static io: SocketIOServer | null = null
  
  /**
   * Initialize WebSocket server
   */
  static initialize(server: HTTPServer): SocketIOServer {
    if (this.io) {
      return this.io
    }
    
    this.io = new SocketIOServer(server, {
      path: '/api/socket',
      cors: {
        origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        methods: ['GET', 'POST']
      }
    })
    
    this.io.on('connection', (socket) => {
      console.log('Client connected:', socket.id)
      
      // Handle auction room joining
      socket.on('join_auction', async (auctionId: string) => {
        try {
          // Validate auction exists and is active
          const auction = await this.validateAuction(auctionId)
          if (auction) {
            socket.join(`auction_${auctionId}`)
            console.log(`Client ${socket.id} joined auction ${auctionId}`)
            
            // Send current auction state
            socket.emit('auction_state', {
              auctionId,
              currentBid: auction.currentBid,
              bidCount: auction.bidCount,
              timeRemaining: this.calculateTimeRemaining(auction.endTime),
              status: auction.status
            })
          }
        } catch (error) {
          socket.emit('error', { message: 'Failed to join auction' })
        }
      })
      
      // Handle leaving auction room
      socket.on('leave_auction', (auctionId: string) => {
        socket.leave(`auction_${auctionId}`)
        console.log(`Client ${socket.id} left auction ${auctionId}`)
      })
      
      // Handle user dashboard joining
      socket.on('join_user_dashboard', async (userId: string) => {
        try {
          // Validate user session
          const session = await this.validateUserSession(socket.request as any)
          if (session?.user?.id === userId) {
            socket.join(`user_${userId}`)
            console.log(`Client ${socket.id} joined user dashboard ${userId}`)
          }
        } catch (error) {
          socket.emit('error', { message: 'Authentication required' })
        }
      })
      
      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id)
      })
    })
    
    return this.io
  }
  
  /**
   * Get WebSocket server instance
   */
  static getInstance(): SocketIOServer | null {
    return this.io
  }
  
  /**
   * Broadcast auction update to all clients in auction room
   */
  static broadcastAuctionUpdate(update: AuctionUpdate): void {
    if (!this.io) return
    
    this.io.to(`auction_${update.auctionId}`).emit('auction_update', update)
  }
  
  /**
   * Send notification to specific user
   */
  static sendUserNotification(userId: string, notification: any): void {
    if (!this.io) return
    
    this.io.to(`user_${userId}`).emit('notification', notification)
  }
  
  /**
   * Broadcast bid update
   */
  static broadcastBidUpdate(auctionId: string, bidData: any): void {
    this.broadcastAuctionUpdate({
      auctionId,
      type: 'bid_placed',
      data: bidData,
      timestamp: new Date()
    })
  }
  
  /**
   * Broadcast auction end
   */
  static broadcastAuctionEnd(auctionId: string, endData: any): void {
    this.broadcastAuctionUpdate({
      auctionId,
      type: 'auction_ended',
      data: endData,
      timestamp: new Date()
    })
  }
  
  /**
   * Broadcast time updates for ending soon auctions
   */
  static broadcastTimeUpdate(auctionId: string, timeRemaining: number): void {
    this.broadcastAuctionUpdate({
      auctionId,
      type: 'time_update',
      data: { timeRemaining },
      timestamp: new Date()
    })
  }
  
  /**
   * Start time update broadcasts for active auctions
   */
  static startTimeUpdates(): void {
    if (!this.io) return
    
    setInterval(async () => {
      try {
        const activeAuctions = await this.getActiveAuctions()
        
        for (const auction of activeAuctions) {
          const timeRemaining = this.calculateTimeRemaining(auction.endTime)
          
          // Only broadcast if auction is ending soon (less than 1 hour)
          if (timeRemaining > 0 && timeRemaining < 3600000) {
            this.broadcastTimeUpdate(auction._id.toString(), timeRemaining)
          }
        }
      } catch (error) {
        console.error('Failed to broadcast time updates:', error)
      }
    }, 30000) // Update every 30 seconds
  }
  
  /**
   * Validate auction exists and get current state
   */
  private static async validateAuction(auctionId: string): Promise<any> {
    const { default: Auction } = await import('@/models/Auction')
    const { default: connectDB } = await import('./db')
    
    await connectDB()
    return await Auction.findById(auctionId).lean()
  }
  
  /**
   * Validate user session
   */
  private static async validateUserSession(req: NextApiRequest): Promise<any> {
    return await getServerSession(req as any, {} as any, authOptions)
  }
  
  /**
   * Get active auctions
   */
  private static async getActiveAuctions(): Promise<any[]> {
    const { default: Auction } = await import('@/models/Auction')
    const { default: connectDB } = await import('./db')
    
    await connectDB()
    return await Auction.find({ status: 'active' }).lean()
  }
  
  /**
   * Calculate time remaining in milliseconds
   */
  private static calculateTimeRemaining(endTime: Date): number {
    const now = new Date().getTime()
    const end = new Date(endTime).getTime()
    return Math.max(0, end - now)
  }
}