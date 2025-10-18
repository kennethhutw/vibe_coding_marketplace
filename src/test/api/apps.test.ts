import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createMocks } from 'node-mocks-http'
import { NextApiRequest, NextApiResponse } from 'next'
import appsHandler from '@/app/api/apps/route'
import appDetailHandler from '@/app/api/apps/[id]/route'

// Mock database
vi.mock('@/lib/db')
vi.mock('@/models/App')
vi.mock('@/models/User')
vi.mock('@/models/Review')

// Mock authentication
vi.mock('next-auth/next', () => ({
  getServerSession: vi.fn()
}))

const mockApps = [
  {
    _id: '507f1f77bcf86cd799439011',
    title: 'Test App 1',
    description: 'First test app',
    creator: {
      _id: 'creator1',
      username: 'creator1',
      displayName: 'Creator One'
    },
    category: 'productivity',
    tags: ['productivity', 'tools'],
    pricing: { type: 'free', currency: 'USD' },
    stats: { rating: 4.5, reviewCount: 10, downloads: 100 },
    status: 'published',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    _id: '507f1f77bcf86cd799439012',
    title: 'Test App 2',
    description: 'Second test app',
    creator: {
      _id: 'creator2',
      username: 'creator2',
      displayName: 'Creator Two'
    },
    category: 'entertainment',
    tags: ['games', 'fun'],
    pricing: { type: 'paid', price: 9.99, currency: 'USD' },
    stats: { rating: 4.0, reviewCount: 5, downloads: 50 },
    status: 'published',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02')
  }
]

describe('/api/apps', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /api/apps', () => {
    it('should return list of published apps', async () => {
      const { App } = await import('@/models/App')
      vi.mocked(App.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              skip: vi.fn().mockResolvedValue(mockApps)
            })
          })
        })
      } as any)

      vi.mocked(App.countDocuments).mockResolvedValue(2)

      const { req, res } = createMocks({
        method: 'GET',
        query: {}
      })

      await appsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.apps).toHaveLength(2)
      expect(data.pagination.total).toBe(2)
    })

    it('should filter apps by category', async () => {
      const { App } = await import('@/models/App')
      const productivityApps = mockApps.filter(app => app.category === 'productivity')
      
      vi.mocked(App.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              skip: vi.fn().mockResolvedValue(productivityApps)
            })
          })
        })
      } as any)

      vi.mocked(App.countDocuments).mockResolvedValue(1)

      const { req, res } = createMocks({
        method: 'GET',
        query: { category: 'productivity' }
      })

      await appsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.apps).toHaveLength(1)
      expect(data.apps[0].category).toBe('productivity')
    })

    it('should search apps by title and description', async () => {
      const { App } = await import('@/models/App')
      
      vi.mocked(App.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              skip: vi.fn().mockResolvedValue([mockApps[0]])
            })
          })
        })
      } as any)

      vi.mocked(App.countDocuments).mockResolvedValue(1)

      const { req, res } = createMocks({
        method: 'GET',
        query: { search: 'Test App 1' }
      })

      await appsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.apps).toHaveLength(1)
      expect(data.apps[0].title).toContain('Test App 1')
    })

    it('should sort apps by different criteria', async () => {
      const { App } = await import('@/models/App')
      
      vi.mocked(App.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              skip: vi.fn().mockResolvedValue(mockApps.reverse())
            })
          })
        })
      } as any)

      vi.mocked(App.countDocuments).mockResolvedValue(2)

      const { req, res } = createMocks({
        method: 'GET',
        query: { sortBy: 'rating', sortOrder: 'desc' }
      })

      await appsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.apps[0].stats.rating).toBeGreaterThanOrEqual(data.apps[1].stats.rating)
    })

    it('should handle pagination correctly', async () => {
      const { App } = await import('@/models/App')
      
      vi.mocked(App.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              skip: vi.fn().mockResolvedValue([mockApps[1]])
            })
          })
        })
      } as any)

      vi.mocked(App.countDocuments).mockResolvedValue(2)

      const { req, res } = createMocks({
        method: 'GET',
        query: { page: '2', limit: '1' }
      })

      await appsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.pagination.page).toBe(2)
      expect(data.pagination.limit).toBe(1)
      expect(data.pagination.total).toBe(2)
      expect(data.pagination.pages).toBe(2)
    })

    it('should handle database errors', async () => {
      const { App } = await import('@/models/App')
      
      vi.mocked(App.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              skip: vi.fn().mockRejectedValue(new Error('Database error'))
            })
          })
        })
      } as any)

      const { req, res } = createMocks({
        method: 'GET',
        query: {}
      })

      await appsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(500)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Failed to fetch apps')
    })
  })

  describe('POST /api/apps', () => {
    it('should create new app with valid data', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'creator1', role: 'creator' }
      } as any)

      const { App } = await import('@/models/App')
      const mockSave = vi.fn().mockResolvedValue({
        ...mockApps[0],
        _id: 'new-app-id'
      })
      
      vi.mocked(App).mockImplementation(() => ({
        save: mockSave
      }) as any)

      const newAppData = {
        title: 'New Test App',
        description: 'This is a new test app with proper description length',
        category: 'productivity',
        tags: ['new', 'test'],
        pricing: { type: 'free', currency: 'USD' }
      }

      const { req, res } = createMocks({
        method: 'POST',
        body: newAppData
      })

      await appsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(201)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.app.title).toBe('New Test App')
      expect(mockSave).toHaveBeenCalled()
    })

    it('should reject app creation without authentication', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue(null)

      const { req, res } = createMocks({
        method: 'POST',
        body: { title: 'Test App' }
      })

      await appsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(401)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Authentication required')
    })

    it('should validate app data before creation', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'creator1', role: 'creator' }
      } as any)

      const invalidAppData = {
        title: 'AB', // Too short
        description: 'Short', // Too short
        category: '',
        tags: [],
        pricing: { type: 'invalid' }
      }

      const { req, res } = createMocks({
        method: 'POST',
        body: invalidAppData
      })

      await appsHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(400)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toContain('Validation error')
    })
  })

  describe('GET /api/apps/[id]', () => {
    it('should return app details with reviews', async () => {
      const { App } = await import('@/models/App')
      const { Review } = await import('@/models/Review')
      
      vi.mocked(App.findById).mockReturnValue({
        populate: vi.fn().mockResolvedValue(mockApps[0])
      } as any)

      vi.mocked(Review.find).mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockResolvedValue([
            {
              _id: 'review1',
              rating: 5,
              title: 'Great app!',
              content: 'This app is amazing',
              user: { displayName: 'Test User' },
              createdAt: new Date()
            }
          ])
        })
      } as any)

      const { req, res } = createMocks({
        method: 'GET',
        query: { id: '507f1f77bcf86cd799439011' }
      })

      await appDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.app._id).toBe('507f1f77bcf86cd799439011')
      expect(data.reviews).toHaveLength(1)
    })

    it('should return 404 for non-existent app', async () => {
      const { App } = await import('@/models/App')
      
      vi.mocked(App.findById).mockReturnValue({
        populate: vi.fn().mockResolvedValue(null)
      } as any)

      const { req, res } = createMocks({
        method: 'GET',
        query: { id: 'non-existent-id' }
      })

      await appDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(404)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('App not found')
    })

    it('should increment view count when app is viewed', async () => {
      const { App } = await import('@/models/App')
      const mockUpdateOne = vi.fn().mockResolvedValue({})
      
      vi.mocked(App.findById).mockReturnValue({
        populate: vi.fn().mockResolvedValue(mockApps[0])
      } as any)

      vi.mocked(App.updateOne).mockImplementation(mockUpdateOne)

      const { req, res } = createMocks({
        method: 'GET',
        query: { id: '507f1f77bcf86cd799439011' }
      })

      await appDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(mockUpdateOne).toHaveBeenCalledWith(
        { _id: '507f1f77bcf86cd799439011' },
        { $inc: { 'stats.views': 1 } }
      )
    })
  })

  describe('PUT /api/apps/[id]', () => {
    it('should update app when user is creator', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'creator1', role: 'creator' }
      } as any)

      const { App } = await import('@/models/App')
      const mockFindByIdAndUpdate = vi.fn().mockReturnValue({
        populate: vi.fn().mockResolvedValue({
          ...mockApps[0],
          title: 'Updated App Title'
        })
      })
      
      vi.mocked(App.findByIdAndUpdate).mockImplementation(mockFindByIdAndUpdate)

      const updateData = {
        title: 'Updated App Title',
        description: 'Updated description with sufficient length'
      }

      const { req, res } = createMocks({
        method: 'PUT',
        query: { id: '507f1f77bcf86cd799439011' },
        body: updateData
      })

      await appDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.app.title).toBe('Updated App Title')
    })

    it('should reject update from non-creator', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'different-user', role: 'user' }
      } as any)

      const { App } = await import('@/models/App')
      vi.mocked(App.findById).mockResolvedValue(mockApps[0])

      const { req, res } = createMocks({
        method: 'PUT',
        query: { id: '507f1f77bcf86cd799439011' },
        body: { title: 'Hacked Title' }
      })

      await appDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(403)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Not authorized to update this app')
    })
  })

  describe('DELETE /api/apps/[id]', () => {
    it('should delete app when user is creator', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'creator1', role: 'creator' }
      } as any)

      const { App } = await import('@/models/App')
      vi.mocked(App.findById).mockResolvedValue(mockApps[0])
      vi.mocked(App.findByIdAndDelete).mockResolvedValue(mockApps[0])

      const { req, res } = createMocks({
        method: 'DELETE',
        query: { id: '507f1f77bcf86cd799439011' }
      })

      await appDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(200)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(true)
      expect(data.message).toBe('App deleted successfully')
    })

    it('should reject deletion from non-creator', async () => {
      const { getServerSession } = await import('next-auth/next')
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: 'different-user', role: 'user' }
      } as any)

      const { App } = await import('@/models/App')
      vi.mocked(App.findById).mockResolvedValue(mockApps[0])

      const { req, res } = createMocks({
        method: 'DELETE',
        query: { id: '507f1f77bcf86cd799439011' }
      })

      await appDetailHandler(req as NextApiRequest, res as NextApiResponse)

      expect(res._getStatusCode()).toBe(403)
      const data = JSON.parse(res._getData())
      expect(data.success).toBe(false)
      expect(data.error).toBe('Not authorized to delete this app')
    })
  })
})