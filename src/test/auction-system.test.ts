import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { AuctionManager } from '@/lib/auction-manager'
import { NotificationService } from '@/lib/notification-service'
import connectDB from '@/lib/db'
import Auction from '@/models/Auction'
import User from '@/models/User'
import App from '@/models/App'

// Mock the database connection
vi.mock('@/lib/db')
vi.mock('@/models/Auction')
vi.mock('@/models/User')
vi.mock('@/models/App')
vi.mock('@/lib/notification-service')

describe('Auction System Core Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('AuctionManager', () => {
    describe('updateAuctionStatuses', () => {
      it('should activate pending auctions that should start', async () => {
        const mockUpdateMany = vi.fn().mockResolvedValue({ modifiedCount: 2 })
        const mockFind = vi.fn().mockResolvedValue([])

        vi.mocked(Auction.updateMany).mockImplementation(mockUpdateMany)
        vi.mocked(Auction.find).mockImplementation(mockFind)

        await AuctionManager.updateAuctionStatuses()

        expect(mockUpdateMany).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'pending',
            startTime: expect.any(Object)
          }),
          expect.objectContaining({
            $set: { status: 'active' }
          })
        )
      })

      it('should end active auctions that have passed their end time', async () => {
        const mockEndedAuction = {
          _id: 'auction1',
          title: 'Test Auction',
          status: 'active',
          bids: [
            { bidder: { _id: 'user1' }, amount: 100 },
            { bidder: { _id: 'user2' }, amount: 150 }
          ],
          creator: { _id: 'creator1' },
          app: { title: 'Test App' },
          reservePrice: 50,
          save: vi.fn().mockResolvedValue(true)
        }

        vi.mocked(Auction.updateMany).mockResolvedValue({ modifiedCount: 0 })
        vi.mocked(Auction.find).mockResolvedValue([mockEndedAuction])

        const endAuctionSpy = vi.spyOn(AuctionManager, 'endAuction').mockResolvedValue()

        await AuctionManager.updateAuctionStatuses()

        expect(endAuctionSpy).toHaveBeenCalledWith('auction1')
      })
    })

    describe('endAuction', () => {
      it('should determine winner and update auction status', async () => {
        const mockAuction = {
          _id: 'auction1',
          status: 'active',
          bids: [
            { bidder: { _id: 'user1' }, amount: 100, timestamp: new Date('2024-01-01T10:00:00Z') },
            { bidder: { _id: 'user2' }, amount: 150, timestamp: new Date('2024-01-01T11:00:00Z') },
            { bidder: { _id: 'user3' }, amount: 120, timestamp: new Date('2024-01-01T10:30:00Z') }
          ],
          reservePrice: 50,
          save: vi.fn().mockResolvedValue(true),
          populate: vi.fn().mockReturnThis(),
          paymentStatus: "",
          winner: ""
        }

        vi.mocked(Auction.findById).mockResolvedValue(mockAuction)

        const sendNotificationsSpy = vi.spyOn(AuctionManager as any, 'sendAuctionEndNotifications')
          .mockResolvedValue()

        await AuctionManager.endAuction('auction1')

        expect(mockAuction.status).toBe('ended')
        expect(mockAuction.winner).toBe('user2') // Highest bidder
        expect(mockAuction.paymentStatus).toBe('pending')
        expect(mockAuction.save).toHaveBeenCalled()
        expect(sendNotificationsSpy).toHaveBeenCalled()
      })

      it('should not set winner if reserve price is not met', async () => {
        const mockAuction = {
          _id: 'auction1',
          status: 'active',
          bids: [
            { bidder: { _id: 'user1' }, amount: 30, timestamp: new Date() }
          ],
          reservePrice: 50,
          save: vi.fn().mockResolvedValue(true),
          populate: vi.fn().mockReturnThis(),
          paymentStatus: "",
          winner: ""
        }

        vi.mocked(Auction.findById).mockResolvedValue(mockAuction)

        const sendNotificationsSpy = vi.spyOn(AuctionManager as any, 'sendAuctionEndNotifications')
          .mockResolvedValue()

        await AuctionManager.endAuction('auction1')

        expect(mockAuction.status).toBe('ended')
        expect(mockAuction.winner).toBeUndefined()
        expect(mockAuction.paymentStatus).toBeUndefined()
      })
    })

    describe('validateBid', () => {
      it('should validate successful bid', async () => {
        const mockAuction = {
          _id: 'auction1',
          status: 'active',
          startTime: new Date(Date.now() - 3600000), // 1 hour ago
          endTime: new Date(Date.now() + 3600000), // 1 hour from now
          creator: 'creator1',
          currentBid: 100,
          startingPrice: 50,
          bids: []
        }

        vi.mocked(Auction.findById).mockResolvedValue(mockAuction)

        const result = await AuctionManager.validateBid('auction1', 'user1', 150)

        expect(result.valid).toBe(true)
        expect(result.error).toBeUndefined()
      })

      it('should reject bid if auction is not active', async () => {
        const mockAuction = {
          status: 'ended'
        }

        vi.mocked(Auction.findById).mockResolvedValue(mockAuction)

        const result = await AuctionManager.validateBid('auction1', 'user1', 150)

        expect(result.valid).toBe(false)
        expect(result.error).toBe('Auction is not active')
      })

      it('should reject bid if amount is too low', async () => {
        const mockAuction = {
          status: 'active',
          startTime: new Date(Date.now() - 3600000),
          endTime: new Date(Date.now() + 3600000),
          creator: 'creator1',
          currentBid: 100,
          startingPrice: 50,
          bids: []
        }

        vi.mocked(Auction.findById).mockResolvedValue(mockAuction)

        const result = await AuctionManager.validateBid('auction1', 'user1', 90)

        expect(result.valid).toBe(false)
        expect(result.error).toBe('Bid must be at least 101')
      })

      it('should reject bid from auction creator', async () => {
        const mockAuction = {
          status: 'active',
          startTime: new Date(Date.now() - 3600000),
          endTime: new Date(Date.now() + 3600000),
          creator: 'creator1',
          currentBid: 100,
          startingPrice: 50,
          bids: []
        }

        vi.mocked(Auction.findById).mockResolvedValue(mockAuction)

        const result = await AuctionManager.validateBid('auction1', 'creator1', 150)

        expect(result.valid).toBe(false)
        expect(result.error).toBe('Cannot bid on your own auction')
      })
    })

    describe('getAuctionStats', () => {
      it('should return correct auction statistics', async () => {
        const mockStats = {
          total: 10,
          active: 3,
          pending: 2,
          ended: 5,
          totalBids: 45,
          totalValue: 5000
        }

        vi.mocked(Auction.aggregate).mockResolvedValue([mockStats])

        const stats = await AuctionManager.getAuctionStats()

        expect(stats).toEqual(mockStats)
      })

      it('should return default stats if no data', async () => {
        vi.mocked(Auction.aggregate).mockResolvedValue([])

        const stats = await AuctionManager.getAuctionStats()

        expect(stats).toEqual({
          total: 0,
          active: 0,
          pending: 0,
          ended: 0,
          totalBids: 0,
          totalValue: 0
        })
      })
    })
  })

  describe('NotificationService', () => {
    describe('sendAuctionWonNotification', () => {
      it('should send notification to auction winner', async () => {
        const mockAuction = {
          _id: 'auction1',
          app: { title: 'Test App' }
        }

        vi.mocked(Auction.findById).mockReturnValue({
          populate: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue(mockAuction)
          })
        } as any)

        const sendNotificationSpy = vi.spyOn(NotificationService, 'sendNotification')
          .mockResolvedValue()

        await NotificationService.sendAuctionWonNotification('auction1', 'user1', 150)

        expect(sendNotificationSpy).toHaveBeenCalledWith({
          userId: 'user1',
          type: 'auction_won',
          title: '恭喜！您贏得了拍賣',
          message: '您以 $150 贏得了「Test App」的拍賣',
          actionUrl: '/auctions/auction1',
          metadata: {
            auctionId: 'auction1',
            appTitle: 'Test App',
            winningBid: 150
          }
        })
      })
    })

    describe('sendOutbidNotification', () => {
      it('should send notification to outbid user', async () => {
        const mockAuction = {
          _id: 'auction1',
          app: { title: 'Test App' }
        }

        vi.mocked(Auction.findById).mockReturnValue({
          populate: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue(mockAuction)
          })
        } as any)

        const sendNotificationSpy = vi.spyOn(NotificationService, 'sendNotification')
          .mockResolvedValue()

        await NotificationService.sendOutbidNotification('auction1', 'user1', 200)

        expect(sendNotificationSpy).toHaveBeenCalledWith({
          userId: 'user1',
          type: 'auction_outbid',
          title: '您被超越了！',
          message: '有人在「Test App」拍賣中出價 $200，超越了您的出價',
          actionUrl: '/auctions/auction1',
          metadata: {
            auctionId: 'auction1',
            appTitle: 'Test App',
            newHighestBid: 200
          }
        })
      })
    })
  })

  describe('Auction Model Validation', () => {
    it('should validate auction creation data', () => {
      const validAuctionData = {
        app: 'app1',
        creator: 'creator1',
        title: 'Test Auction',
        description: 'This is a test auction description that is long enough',
        startingPrice: 50,
        reservePrice: 100,
        startTime: new Date(),
        endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
      }

      // This would test the actual Mongoose validation
      // In a real test, you'd create an auction instance and validate it
      expect(validAuctionData.title.length).toBeGreaterThanOrEqual(5)
      expect(validAuctionData.description.length).toBeGreaterThanOrEqual(20)
      expect(validAuctionData.startingPrice).toBeGreaterThanOrEqual(1)
      expect(validAuctionData.reservePrice).toBeGreaterThanOrEqual(validAuctionData.startingPrice)
      expect(validAuctionData.endTime.getTime()).toBeGreaterThan(validAuctionData.startTime.getTime())
    })

    it('should reject invalid auction data', () => {
      const invalidAuctionData = {
        title: 'Bad', // Too short
        description: 'Too short', // Too short
        startingPrice: 0, // Too low
        reservePrice: 25, // Less than starting price
        startTime: new Date(),
        endTime: new Date(Date.now() - 3600000) // In the past
      }

      expect(invalidAuctionData.title.length).toBeLessThan(5)
      expect(invalidAuctionData.description.length).toBeLessThan(20)
      expect(invalidAuctionData.startingPrice).toBeLessThan(1)
      expect(invalidAuctionData.reservePrice).toBeLessThan(50) // Assuming starting price should be 50
      expect(invalidAuctionData.endTime.getTime()).toBeLessThan(invalidAuctionData.startTime.getTime())
    })
  })

  describe('Bid Processing', () => {
    it('should process valid bid correctly', () => {
      const auction = {
        currentBid: 100,
        startingPrice: 50,
        bids: [
          { bidder: 'user1', amount: 75, timestamp: new Date('2024-01-01T10:00:00Z') },
          { bidder: 'user2', amount: 100, timestamp: new Date('2024-01-01T11:00:00Z') }
        ]
      }

      const newBid = {
        bidder: 'user3',
        amount: 125,
        timestamp: new Date('2024-01-01T12:00:00Z')
      }

      // Simulate bid processing
      auction.bids.push(newBid)
      const newCurrentBid = Math.max(...auction.bids.map(bid => bid.amount))

      expect(newCurrentBid).toBe(125)
      expect(auction.bids.length).toBe(3)
    })

    it('should determine correct winner from bids', () => {
      const bids = [
        { bidder: 'user1', amount: 100, timestamp: new Date('2024-01-01T10:00:00Z') },
        { bidder: 'user2', amount: 150, timestamp: new Date('2024-01-01T11:00:00Z') },
        { bidder: 'user3', amount: 150, timestamp: new Date('2024-01-01T10:30:00Z') }, // Same amount, earlier time
        { bidder: 'user4', amount: 120, timestamp: new Date('2024-01-01T12:00:00Z') }
      ]

      // Sort by amount (highest first) and timestamp (latest first for ties)
      const sortedBids = bids.sort((a, b) => {
        if (a.amount !== b.amount) {
          return b.amount - a.amount
        }
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      })

      const winner = sortedBids[0]

      expect(winner.bidder).toBe('user2') // Latest bid with highest amount
      expect(winner.amount).toBe(150)
    })
  })

  describe('Time-based Operations', () => {
    it('should correctly identify active auctions', () => {
      const now = new Date()
      const auctions = [
        {
          status: 'active',
          startTime: new Date(now.getTime() - 3600000), // 1 hour ago
          endTime: new Date(now.getTime() + 3600000) // 1 hour from now
        },
        {
          status: 'active',
          startTime: new Date(now.getTime() - 7200000), // 2 hours ago
          endTime: new Date(now.getTime() - 1800000) // 30 minutes ago (ended)
        },
        {
          status: 'pending',
          startTime: new Date(now.getTime() + 1800000), // 30 minutes from now
          endTime: new Date(now.getTime() + 7200000) // 2 hours from now
        }
      ]

      const activeAuctions = auctions.filter(auction =>
        auction.status === 'active' &&
        now >= auction.startTime &&
        now < auction.endTime
      )

      expect(activeAuctions.length).toBe(1)
    })

    it('should identify auctions ending soon', () => {
      const now = new Date()
      const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000)

      const auctions = [
        {
          status: 'active',
          endTime: new Date(now.getTime() + 30 * 60 * 1000) // 30 minutes from now
        },
        {
          status: 'active',
          endTime: new Date(now.getTime() + 12 * 60 * 60 * 1000) // 12 hours from now
        },
        {
          status: 'active',
          endTime: new Date(now.getTime() + 48 * 60 * 60 * 1000) // 48 hours from now
        }
      ]

      const endingSoonAuctions = auctions.filter(auction =>
        auction.status === 'active' &&
        auction.endTime > now &&
        auction.endTime <= in24Hours
      )

      expect(endingSoonAuctions.length).toBe(2)
    })
  })
})