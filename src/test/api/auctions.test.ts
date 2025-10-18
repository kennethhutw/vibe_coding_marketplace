import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createMocks } from 'node-mocks-http'
import { NextApiRequest, NextApiResponse } from 'next'
import auctionsHandler from '@/app/api/auctions/route'
import auctionDetailHandler from '@/app/api/auctions/[id]/route'
import bidHandler from '@/app/api/auctions/[id]/bid/route'

// Mock dependencies
vi.mock('@/lib/db')
vi.mock('@/models/Auction')
vi.mock('@/models/App')
vi.mock('@/models/User')
vi.mock('@/lib/auction-manager')
vi.mock('next-auth/next')

const mockAuctions = [
  {
    _id: '507f1f77bcf86cd799439011',
    title: 'Premium App Auction',
    description: 'Auctioning a premium productivity app',
    app: {
      _id: 'app1',
      title: 'TaskMaster Pro',
      creator: 'creator1'
    },
    creator: {
      _id: 'creator1',
      username: 'appcreator',
      displayName: 'App Creator'
    },
    startingPrice: 100,
    reservePrice: 500,
    currentBid: 250,
    bidCount: 3,
    startTime: new Date('2024-01-01T10:00:00Z'),
    endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    status: 'active',
    bids: [
      {
        bidder: { _id: 'bidder1', displayName: 'Bidder One' },
        amount: 150,
        timestamp: new Date('2024-01-01T11:00:00Z')
      },
      {
        bidder: { _id: 'bidder2', displayName: 'Bidder Two' },
        amount: 200,
        timestamp: new Date('2024-01-01T12:00:00Z')
      },
      {
        bidder: { _id: 'bidder3', displayName: 'Bidder Three' },
        amount: 250,
        timestamp: new Date('2024-01-01T13:00:00Z')
      }
    ]
  }
]

describe('/api/auctions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /api/auctions', () => {
    it('should return list of active auctions', async () => {
      const { Auction } = await import('@/models/Auction')
      
      vi.mocked(Auction.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              skip: vi.fn().mockResolvedValue(mockAuctions)
            })
          })
        })
      } as any)

      vi.mocked(Auction.countDocuments).mockResolvedValue(1)

      const { req, res } = createMocks({
        method: 'GET',
        query: {}
      })

      await auctionsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.auctions).toHaveLength(1)
      expect(data.auctions[0].status).toBe('active')
    })

    it('should filter auctions by status', async () => {
      const { Auction } = await import('@/models/Auction')
      
      vi.mocked(Auction.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              skip: vi.fn().mockResolvedValue([])
            })
          })
        })
      } as any)

      vi.mocked(Auction.countDocuments).mockResolvedValue(0)

      const { req, res } = createMocks({
        method: 'GET',
        query: { status: 'ended' }
      })

      await auctionsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.auctions).toHaveLength(0)
    })

    it('should sort auctions by end time', async () => {
      const { Auction } = await import('@/models/Auction')
      
      vi.mocked(Auction.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              skip: vi.fn().mockResolvedValue(mockAuctions)
            })
          })
        })
      } as any)

      const { req, res } = createMocks({
        method: 'GET',
        query: { sortBy: 'endTime', sortOrder: 'asc' }
      })

      await auctionsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
    })
  })

  describe('POST /api/auctions', () => {
    it('should create new auction with valid data', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'creator1', role: 'creator' }
      } as any)

      const { App } = await import('@/models/App')
      vi.mocked(App.findById).mockResolvedValue({
        _id: 'app1',
        creator: 'creator1',
        title: 'Test App'
      })

      const { Auction } = await import('@/models/Auction')
      const mockSave = vi.fn().mockResolvedValue({
        ...mockAuctions[0],
        _id: 'new-auction-id'
      })
      
      vi.mocked(Auction).mockImplementation(() => ({
        save: mockSave
      }) as any)

      const newAuctionData = {
        appId: 'app1',
        title: 'New Auction Title',
        description: 'This is a new auction with proper description length',
        startingPrice: 50,
        reservePrice: 200,
        duration: 7
      }

      const { req, res } = createMocks({
        method: 'POST',
        body: newAuctionData
      })

      await auctionsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(201)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(mockSave).toHaveBeenCalled()
    })

    it('should reject auction creation without authentication', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue(null)

      const { req, res } = createMocks({
        method: 'POST',
        body: { title: 'Test Auction' }
      })

      await auctionsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(401)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Authentication required')
    })

    it('should reject auction for non-owned app', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'different-creator', role: 'creator' }
      } as any)

      const { App } = await import('@/models/App')
      vi.mocked(App.findById).mockResolvedValue({
        _id: 'app1',
        creator: 'creator1', // Different creator
        title: 'Test App'
      })

      const { req, res } = createMocks({
        method: 'POST',
        body: {
          appId: 'app1',
          title: 'Unauthorized Auction',
          description: 'This should not be allowed',
          startingPrice: 50,
          duration: 7
        }
      })

      await auctionsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(403)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('You can only auction your own apps')
    })
  })

  describe('GET /api/auctions/[id]', () => {
    it('should return auction details with bid history', async () => {
      const { Auction } = await import('@/models/Auction')
      
      vi.mocked(Auction.findById).mockReturnValue({
        populate: vi.fn().mockResolvedValue(mockAuctions[0])
      } as any)

      const { req, res } = createMocks({
        method: 'GET',
        query: { id: '507f1f77bcf86cd799439011' }
      })

      await auctionDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.auction._id).toBe('507f1f77bcf86cd799439011')
      expect(data.auction.bids).toHaveLength(3)
    })

    it('should return 404 for non-existent auction', async () => {
      const { Auction } = await import('@/models/Auction')
      
      vi.mocked(Auction.findById).mockReturnValue({
        populate: vi.fn().mockResolvedValue(null)
      } as any)

      const { req, res } = createMocks({
        method: 'GET',
        query: { id: 'non-existent-id' }
      })

      await auctionDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(404)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Auction not found')
    })
  })

  describe('POST /api/auctions/[id]/bid', () => {
    it('should place valid bid', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'bidder4', role: 'user' }
      } as any)

      const { AuctionManager } = await import('@/lib/auction-manager')
      vi.mocked(AuctionManager.validateBid).mockResolvedValue({
        valid: true
      })

      const { Auction } = await import('@/models/Auction')
      const mockSave = vi.fn().mockResolvedValue(true)
      const mockAuction = {
        ...mockAuctions[0],
        bids: [...mockAuctions[0].bids],
        save: mockSave
      }
      
      vi.mocked(Auction.findById).mockResolvedValue(mockAuction)

      const bidData = {
        amount: 300
      }

      const { req, res } = createMocks({
        method: 'POST',
        query: { id: '507f1f77bcf86cd799439011' },
        body: bidData
      })

      await bidHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(mockSave).toHaveBeenCalled()
    })

    it('should reject invalid bid', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'bidder4', role: 'user' }
      } as any)

      const { AuctionManager } = await import('@/lib/auction-manager')
      vi.mocked(AuctionManager.validateBid).mockResolvedValue({
        valid: false,
        error: 'Bid amount too low'
      })

      const bidData = {
        amount: 200 // Lower than current bid
      }

      const { req, res } = createMocks({
        method: 'POST',
        query: { id: '507f1f77bcf86cd799439011' },
        body: bidData
      })

      await bidHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(400)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Bid amount too low')
    })

    it('should reject bid from auction creator', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'creator1', role: 'creator' } // Same as auction creator
      } as any)

      const { AuctionManager } = await import('@/lib/auction-manager')
      vi.mocked(AuctionManager.validateBid).mockResolvedValue({
        valid: false,
        error: 'Cannot bid on your own auction'
      })

      const bidData = {
        amount: 300
      }

      const { req, res } = createMocks({
        method: 'POST',
        query: { id: '507f1f77bcf86cd799439011' },
        body: bidData
      })

      await bidHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(400)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Cannot bid on your own auction')
    })

    it('should reject bid without authentication', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue(null)

      const { req, res } = createMocks({
        method: 'POST',
        query: { id: '507f1f77bcf86cd799439011' },
        body: { amount: 300 }
      })

      await bidHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(401)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Authentication required')
    })

    it('should update auction statistics after successful bid', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'bidder4', role: 'user' }
      } as any)

      const { AuctionManager } = await import('@/lib/auction-manager')
      vi.mocked(AuctionManager.validateBid).mockResolvedValue({
        valid: true
      })

      const { Auction } = await import('@/models/Auction')
      const mockSave = vi.fn().mockResolvedValue(true)
      const mockAuction = {
        ...mockAuctions[0],
        bids: [...mockAuctions[0].bids],
        currentBid: 250,
        bidCount: 3,
        save: mockSave
      }
      
      vi.mocked(Auction.findById).mockResolvedValue(mockAuction)

      const bidData = {
        amount: 300
      }

      const { req, res } = createMocks({
        method: 'POST',
        query: { id: '507f1f77bcf86cd799439011' },
        body: bidData
      })

      await bidHandler(req as NextApiRequest, res as NextApiResponse)

      expect(mockAuction.currentBid).toBe(300)
      expect(mockAuction.bidCount).toBe(4)
      expect(mockAuction.bids).toHaveLength(4)
      expect(mockSave).toHaveBeenCalled()
    })
  })

  describe('PUT /api/auctions/[id]', () => {
    it('should update auction when user is creator', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'creator1', role: 'creator' }
      } as any)

      const { Auction } = await import('@/models/Auction')
      vi.mocked(Auction.findById).mockResolvedValue(mockAuctions[0])
      
      const mockFindByIdAndUpdate = vi.fn().mockReturnValue({
        populate: vi.fn().mockResolvedValue({
          ...mockAuctions[0],
          title: 'Updated Auction Title'
        })
      })
      
      vi.mocked(Auction.findByIdAndUpdate).mockImplementation(mockFindByIdAndUpdate)

      const updateData = {
        title: 'Updated Auction Title',
        description: 'Updated description with sufficient length'
      }

      const { req, res } = createMocks({
        method: 'PUT',
        query: { id: '507f1f77bcf86cd799439011' },
        body: updateData
      })

      await auctionDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.auction.title).toBe('Updated Auction Title')
    })

    it('should reject update from non-creator', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'different-user', role: 'user' }
      } as any)

      const { Auction } = await import('@/models/Auction')
      vi.mocked(Auction.findById).mockResolvedValue(mockAuctions[0])

      const { req, res } = createMocks({
        method: 'PUT',
        query: { id: '507f1f77bcf86cd799439011' },
        body: { title: 'Hacked Title' }
      })

      await auctionDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(403)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Not authorized to update this auction')
    })

    it('should prevent updates to active auctions with bids', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'creator1', role: 'creator' }
      } as any)

      const { Auction } = await import('@/models/Auction')
      const auctionWithBids = {
        ...mockAuctions[0],
        bidCount: 5,
        status: 'active'
      }
      vi.mocked(Auction.findById).mockResolvedValue(auctionWithBids)

      const { req, res } = createMocks({
        method: 'PUT',
        query: { id: '507f1f77bcf86cd799439011' },
        body: { startingPrice: 200 }
      })

      await auctionDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(400)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Cannot modify auction with existing bids')
    })
  })
})