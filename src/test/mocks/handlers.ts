import { http, HttpResponse } from 'msw'
import { generateMockApp, generateMockAuction, generateMockUser } from '../utils/test-utils'

// Mock data
const mockApps = [
  generateMockApp({ _id: 'app1', title: 'Productivity Master' }),
  generateMockApp({ _id: 'app2', title: 'Game Engine Pro', category: 'development' }),
  generateMockApp({ _id: 'app3', title: 'Design Studio', category: 'design' }),
]

const mockAuctions = [
  generateMockAuction({ _id: 'auction1', title: 'Premium App Auction' }),
  generateMockAuction({ _id: 'auction2', title: 'Game Assets Auction', status: 'ended' }),
]

const mockUsers = [
  generateMockUser({ _id: 'user1', username: 'testuser1' }),
  generateMockUser({ _id: 'user2', username: 'testuser2', role: 'creator' }),
]

export const handlers = [
  // Apps API
  http.get('/api/apps', ({ request }) => {
    const url = new URL(request.url)
    const search = url.searchParams.get('search')
    const category = url.searchParams.get('category')
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '12')

    let filteredApps = [...mockApps]

    // Apply search filter
    if (search) {
      filteredApps = filteredApps.filter(app =>
        app.title.toLowerCase().includes(search.toLowerCase()) ||
        app.description.toLowerCase().includes(search.toLowerCase())
      )
    }

    // Apply category filter
    if (category) {
      filteredApps = filteredApps.filter(app => app.category === category)
    }

    // Apply pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedApps = filteredApps.slice(startIndex, endIndex)

    return HttpResponse.json({
      success: true,
      apps: paginatedApps,
      pagination: {
        page,
        limit,
        total: filteredApps.length,
        pages: Math.ceil(filteredApps.length / limit),
      },
    })
  }),

  http.get('/api/apps/:id', ({ params }) => {
    const app = mockApps.find(a => a._id === params.id)
    
    if (!app) {
      return HttpResponse.json(
        { success: false, error: 'App not found' },
        { status: 404 }
      )
    }

    return HttpResponse.json({
      success: true,
      app,
      reviews: [
        {
          _id: 'review1',
          rating: 5,
          title: 'Great app!',
          content: 'This app is amazing',
          user: { displayName: 'Test User' },
          createdAt: new Date(),
        },
      ],
    })
  }),

  http.post('/api/apps', async ({ request }) => {
    const body = await request.json()
    
    // Simulate validation
    if (!body.title || body.title.length < 3) {
      return HttpResponse.json(
        { success: false, error: 'Validation error: Title too short' },
        { status: 400 }
      )
    }

    const newApp = generateMockApp({
      _id: 'new-app-id',
      ...body,
    })

    return HttpResponse.json(
      { success: true, app: newApp },
      { status: 201 }
    )
  }),

  // Auctions API
  http.get('/api/auctions', ({ request }) => {
    const url = new URL(request.url)
    const status = url.searchParams.get('status')

    let filteredAuctions = [...mockAuctions]

    if (status) {
      filteredAuctions = filteredAuctions.filter(auction => auction.status === status)
    }

    return HttpResponse.json({
      success: true,
      auctions: filteredAuctions,
      pagination: {
        page: 1,
        limit: 12,
        total: filteredAuctions.length,
        pages: 1,
      },
    })
  }),

  http.get('/api/auctions/:id', ({ params }) => {
    const auction = mockAuctions.find(a => a._id === params.id)
    
    if (!auction) {
      return HttpResponse.json(
        { success: false, error: 'Auction not found' },
        { status: 404 }
      )
    }

    return HttpResponse.json({
      success: true,
      auction,
    })
  }),

  http.post('/api/auctions/:id/bid', async ({ params, request }) => {
    const body = await request.json()
    const auction = mockAuctions.find(a => a._id === params.id)
    
    if (!auction) {
      return HttpResponse.json(
        { success: false, error: 'Auction not found' },
        { status: 404 }
      )
    }

    if (body.amount <= auction.currentBid) {
      return HttpResponse.json(
        { success: false, error: 'Bid must be higher than current bid' },
        { status: 400 }
      )
    }

    // Update auction with new bid
    auction.currentBid = body.amount
    auction.bidCount += 1
    auction.bids.push({
      bidder: { _id: 'current-user', displayName: 'Current User' },
      amount: body.amount,
      timestamp: new Date(),
    })

    return HttpResponse.json({
      success: true,
      auction,
      message: 'Bid placed successfully',
    })
  }),

  // Users API
  http.get('/api/users/:id', ({ params }) => {
    const user = mockUsers.find(u => u._id === params.id)
    
    if (!user) {
      return HttpResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    return HttpResponse.json({
      success: true,
      user,
    })
  }),

  // Reviews API
  http.post('/api/apps/:id/reviews', async ({ params, request }) => {
    const body = await request.json()
    
    if (!body.rating || body.rating < 1 || body.rating > 5) {
      return HttpResponse.json(
        { success: false, error: 'Invalid rating' },
        { status: 400 }
      )
    }

    const newReview = {
      _id: 'new-review-id',
      app: params.id,
      user: { _id: 'current-user', displayName: 'Current User' },
      ...body,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return HttpResponse.json(
      { success: true, review: newReview },
      { status: 201 }
    )
  }),

  // Analytics API
  http.get('/api/analytics/apps', () => {
    return HttpResponse.json({
      success: true,
      stats: {
        totalApps: mockApps.length,
        totalDownloads: 10000,
        averageRating: 4.5,
        topCategories: [
          { category: 'productivity', count: 5 },
          { category: 'development', count: 3 },
          { category: 'design', count: 2 },
        ],
      },
    })
  }),

  // Search API
  http.get('/api/search', ({ request }) => {
    const url = new URL(request.url)
    const query = url.searchParams.get('q')
    
    if (!query) {
      return HttpResponse.json({
        success: true,
        results: {
          apps: [],
          auctions: [],
          creators: [],
        },
      })
    }

    const searchResults = {
      apps: mockApps.filter(app =>
        app.title.toLowerCase().includes(query.toLowerCase())
      ),
      auctions: mockAuctions.filter(auction =>
        auction.title.toLowerCase().includes(query.toLowerCase())
      ),
      creators: mockUsers.filter(user =>
        user.displayName.toLowerCase().includes(query.toLowerCase())
      ),
    }

    return HttpResponse.json({
      success: true,
      results: searchResults,
    })
  }),

  // Error simulation endpoints
  http.get('/api/error/500', () => {
    return HttpResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }),

  http.get('/api/error/timeout', () => {
    return new Promise(() => {
      // Never resolves to simulate timeout
    })
  }),

  // Authentication endpoints
  http.post('/api/auth/signin', async ({ request }) => {
    const body = await request.json()
    
    if (body.email === 'test@example.com' && body.password === 'password') {
      return HttpResponse.json({
        success: true,
        user: mockUsers[0],
        token: 'mock-jwt-token',
      })
    }

    return HttpResponse.json(
      { success: false, error: 'Invalid credentials' },
      { status: 401 }
    )
  }),

  http.post('/api/auth/signup', async ({ request }) => {
    const body = await request.json()
    
    // Simulate email already exists
    if (body.email === 'existing@example.com') {
      return HttpResponse.json(
        { success: false, error: 'Email already exists' },
        { status: 409 }
      )
    }

    const newUser = generateMockUser({
      _id: 'new-user-id',
      email: body.email,
      username: body.username,
      displayName: body.displayName,
    })

    return HttpResponse.json(
      { success: true, user: newUser },
      { status: 201 }
    )
  }),
]