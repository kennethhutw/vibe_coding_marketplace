import { Server as SocketIOServer } from 'socket.io'
import { Server as HTTPServer } from 'http'
import { NextApiRequest } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import connectDB from './db'
import User from '@/models/User'
import Auction from '@/models/Auction'
import Notification from '@/models/Notification'

export interface SocketUser {
    id: string
    username: string
    role: string
}

export interface AuctionUpdate {
    auctionId: string
    type: 'bid_placed' | 'auction_ended' | 'time_update' | 'status_change' | 'auction_started'
    data: any
    timestamp: Date
}

export interface MessageData {
    from: string
    to: string
    message: string
    type: 'text' | 'system'
    timestamp: Date
}

export class SocketServer {
    private static io: SocketIOServer | null = null
    private static connectedUsers = new Map<string, SocketUser>()

    static initialize(server: HTTPServer): SocketIOServer {
        if (this.io) {
            return this.io
        }

        this.io = new SocketIOServer(server, {
            path: '/api/socket',
            cors: {
                origin: process.env.NEXTAUTH_URL || 'http://localhost:3003',
                methods: ['GET', 'POST'],
                credentials: true
            },
            transports: ['websocket', 'polling']
        })

        this.setupEventHandlers()
        this.startPeriodicUpdates()

        return this.io
    }

    private static setupEventHandlers(): void {
        if (!this.io) return

        this.io.on('connection', async (socket) => {
            console.log('Client connected:', socket.id)

            // Authenticate user on connection
            socket.on('authenticate', async (token: string) => {
                try {
                    const session = await this.validateSession(token)
                    if (session?.user) {
                        const user: SocketUser = {
                            id: session.user.id,
                            username: session.user.username || session.user.email,
                            role: session.user.role || 'user'
                        }

                        this.connectedUsers.set(socket.id, user)
                        socket.join(`user_${user.id}`)

                        socket.emit('authenticated', { user })
                        console.log(`User authenticated: ${user.username} (${socket.id})`)

                        // Send unread notifications count
                        const unreadCount = await this.getUnreadNotificationsCount(user.id)
                        socket.emit('unread_notifications', { count: unreadCount })
                    }
                } catch (error) {
                    socket.emit('auth_error', { message: 'Authentication failed' })
                }
            })

            // Join auction room
            socket.on('join_auction', async (auctionId: string) => {
                try {
                    const auction = await this.validateAuction(auctionId)
                    if (auction) {
                        socket.join(`auction_${auctionId}`)
                        console.log(`Client ${socket.id} joined auction ${auctionId}`)

                        // Send current auction state
                        const timeRemaining = this.calculateTimeRemaining(auction.endTime)
                        socket.emit('auction_state', {
                            auctionId,
                            currentBid: auction.currentBid,
                            bidCount: auction.bidCount,
                            timeRemaining,
                            status: auction.status,
                            bids: auction.bids?.slice(-5) || [] // Last 5 bids
                        })
                    }
                } catch (error) {
                    socket.emit('error', { message: 'Failed to join auction' })
                }
            })

            // Leave auction room
            socket.on('leave_auction', (auctionId: string) => {
                socket.leave(`auction_${auctionId}`)
                console.log(`Client ${socket.id} left auction ${auctionId}`)
            })

            // Join user dashboard
            socket.on('join_dashboard', async () => {
                const user = this.connectedUsers.get(socket.id)
                if (user) {
                    socket.join(`dashboard_${user.id}`)
                    console.log(`User ${user.username} joined dashboard`)
                }
            })

            // Handle private messages
            socket.on('send_message', async (data: { to: string, message: string }) => {
                const sender = this.connectedUsers.get(socket.id)
                if (!sender) return

                const messageData: MessageData = {
                    from: sender.id,
                    to: data.to,
                    message: data.message,
                    type: 'text',
                    timestamp: new Date()
                }

                // Send to recipient
                this.io?.to(`user_${data.to}`).emit('new_message', {
                    ...messageData,
                    senderName: sender.username
                })

                // Confirm to sender
                socket.emit('message_sent', messageData)

                console.log(`Message from ${sender.username} to ${data.to}`)
            })

            // Mark notifications as read
            socket.on('mark_notifications_read', async (notificationIds: string[]) => {
                const user = this.connectedUsers.get(socket.id)
                if (!user) return

                try {
                    await this.markNotificationsAsRead(user.id, notificationIds)
                    const unreadCount = await this.getUnreadNotificationsCount(user.id)
                    socket.emit('unread_notifications', { count: unreadCount })
                } catch (error) {
                    socket.emit('error', { message: 'Failed to mark notifications as read' })
                }
            })

            // Handle typing indicators
            socket.on('typing_start', (data: { auctionId?: string, userId?: string }) => {
                const user = this.connectedUsers.get(socket.id)
                if (!user) return

                if (data.auctionId) {
                    socket.to(`auction_${data.auctionId}`).emit('user_typing', {
                        userId: user.id,
                        username: user.username
                    })
                } else if (data.userId) {
                    socket.to(`user_${data.userId}`).emit('user_typing', {
                        userId: user.id,
                        username: user.username
                    })
                }
            })

            socket.on('typing_stop', (data: { auctionId?: string, userId?: string }) => {
                const user = this.connectedUsers.get(socket.id)
                if (!user) return

                if (data.auctionId) {
                    socket.to(`auction_${data.auctionId}`).emit('user_stopped_typing', {
                        userId: user.id
                    })
                } else if (data.userId) {
                    socket.to(`user_${data.userId}`).emit('user_stopped_typing', {
                        userId: user.id
                    })
                }
            })

            // Handle disconnect
            socket.on('disconnect', () => {
                const user = this.connectedUsers.get(socket.id)
                if (user) {
                    console.log(`User disconnected: ${user.username} (${socket.id})`)
                    this.connectedUsers.delete(socket.id)
                }
            })
        })
    }

    static getInstance(): SocketIOServer | null {
        return this.io
    }

    // Broadcast auction updates
    static broadcastAuctionUpdate(update: AuctionUpdate): void {
        if (!this.io) return
        this.io.to(`auction_${update.auctionId}`).emit('auction_update', update)
    }

    // Send notification to user
    static sendUserNotification(userId: string, notification: any): void {
        if (!this.io) return
        this.io.to(`user_${userId}`).emit('notification', notification)
    }

    // Broadcast to all users
    static broadcastToAll(event: string, data: any): void {
        if (!this.io) return
        this.io.emit(event, data)
    }

    // Send system message
    static sendSystemMessage(userId: string, message: string): void {
        if (!this.io) return

        const messageData: MessageData = {
            from: 'system',
            to: userId,
            message,
            type: 'system',
            timestamp: new Date()
        }

        this.io.to(`user_${userId}`).emit('system_message', messageData)
    }

    // Get online users count
    static getOnlineUsersCount(): number {
        return this.connectedUsers.size
    }

    // Get online users in auction
    static async getAuctionParticipants(auctionId: string): Promise<string[]> {
        if (!this.io) return []

        const room = this.io.sockets.adapter.rooms.get(`auction_${auctionId}`)
        return room ? Array.from(room) : []
    }

    private static startPeriodicUpdates(): void {
        // Update auction timers every 30 seconds
        setInterval(async () => {
            try {
                await this.broadcastAuctionTimeUpdates()
            } catch (error) {
                console.error('Failed to broadcast time updates:', error)
            }
        }, 30000)

        // Clean up old connections every 5 minutes
        setInterval(() => {
            this.cleanupConnections()
        }, 300000)
    }

    private static async broadcastAuctionTimeUpdates(): Promise<void> {
        if (!this.io) return

        await connectDB()
        const activeAuctions = await Auction.find({
            status: 'active',
            endTime: { $gt: new Date() }
        }).lean()

        for (const auction of activeAuctions) {
            const timeRemaining = this.calculateTimeRemaining(auction.endTime)

            // Only broadcast if auction is ending soon (less than 1 hour)
            if (timeRemaining > 0 && timeRemaining < 3600000) {
                this.broadcastAuctionUpdate({
                    auctionId: auction._id.toString(),
                    type: 'time_update',
                    data: { timeRemaining },
                    timestamp: new Date()
                })
            }
        }
    }

    private static cleanupConnections(): void {
        // Remove disconnected users from the map
        const connectedSocketIds = this.io?.sockets.sockets.keys() || []
        const activeSocketIds = new Set(connectedSocketIds)

        for (const [socketId] of this.connectedUsers) {
            if (!activeSocketIds.has(socketId)) {
                this.connectedUsers.delete(socketId)
            }
        }
    }

    private static async validateSession(token: string): Promise<any> {
        // In a real implementation, you would validate the JWT token
        // For now, we'll use a simple approach
        try {
            await connectDB()
            const user = await User.findById(token).lean()
            return user ? { user } : null
        } catch {
            return null
        }
    }

    private static async validateAuction(auctionId: string): Promise<any> {
        await connectDB()
        return await Auction.findById(auctionId).lean()
    }

    private static calculateTimeRemaining(endTime: Date): number {
        const now = new Date().getTime()
        const end = new Date(endTime).getTime()
        return Math.max(0, end - now)
    }

    private static async getUnreadNotificationsCount(userId: string): Promise<number> {
        await connectDB()
        return await Notification.countDocuments({
            user: userId,
            isRead: false
        })
    }

    private static async markNotificationsAsRead(userId: string, notificationIds: string[]): Promise<void> {
        await connectDB()
        await Notification.updateMany(
            {
                _id: { $in: notificationIds },
                user: userId
            },
            {
                isRead: true,
                readAt: new Date()
            }
        )
    }
}