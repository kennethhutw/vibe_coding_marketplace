import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App, Review } from '@/models'
import { withErrorHandler, withAuth, createSuccessResponse } from '@/lib/api-handler'
import { NotFoundError, AuthorizationError } from '@/lib/errors'
import { updateUserStats } from '@/lib/data-utils'

interface RouteContext {
  params: { id: string }
}

// GET /api/apps/[id]/stats - Get detailed app statistics
export const GET = withAuth(async (req: NextRequest, context: RouteContext) => {
  await connectDB()

  const { id } = context.params
  const user = (req as any).user

  // Find the app
  const app = await App.findById(id).populate('creator', 'username displayName')
  if (!app) {
    throw new NotFoundError('App not found')
  }

  // Check if user has permission to view detailed stats
  const canViewDetailedStats = app.creator._id.toString() === user.id || user.role === 'admin'

  if (!canViewDetailedStats) {
    // Return basic public stats only
    return createSuccessResponse({
      basic: {
        downloads: app.stats.downloads,
        views: app.stats.views,
        rating: app.stats.rating,
        reviewCount: app.stats.reviewCount,
        favorites: app.stats.favorites
      }
    })
  }

  // Get detailed statistics for owner/admin
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  // Get recent reviews
  const recentReviews = await Review.find({
    app: id,
    createdAt: { $gte: thirtyDaysAgo }
  }).populate('user', 'username displayName avatar')

  // Calculate rating distribution
  const allReviews = await Review.find({ app: id, status: 'published' })
  const ratingDistribution = {
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0
  }
  
  allReviews.forEach(review => {
    ratingDistribution[review.rating as keyof typeof ratingDistribution]++
  })

  // Calculate trends (simplified - in production you'd store daily stats)
  const weeklyGrowth = {
    downloads: Math.floor(Math.random() * 100), // Placeholder
    views: Math.floor(Math.random() * 500),
    reviews: recentReviews.filter(r => r.createdAt >= sevenDaysAgo).length
  }

  return createSuccessResponse({
    basic: app.stats,
    detailed: {
      ratingDistribution,
      recentReviews: recentReviews.slice(0, 10), // Last 10 reviews
      weeklyGrowth,
      totalReviews: allReviews.length,
      averageRating: allReviews.length > 0 
        ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length 
        : 0
    }
  })
})

// POST /api/apps/[id]/stats - Update app statistics (internal use)
export const POST = withAuth(async (req: NextRequest, context: RouteContext) => {
  await connectDB()

  const { id } = context.params
  const body = await req.json()
  const user = (req as any).user

  // Find the app
  const app = await App.findById(id)
  if (!app) {
    throw new NotFoundError('App not found')
  }

  // Only app owner or admin can update stats
  if (app.creator.toString() !== user.id && user.role !== 'admin') {
    throw new AuthorizationError('You can only update stats for your own apps')
  }

  // Update allowed stats
  const allowedUpdates = ['downloads', 'views', 'favorites']
  const updates: any = {}

  for (const field of allowedUpdates) {
    if (body[field] !== undefined && typeof body[field] === 'number' && body[field] >= 0) {
      updates[`stats.${field}`] = body[field]
    }
  }

  if (Object.keys(updates).length === 0) {
    return createSuccessResponse({ message: 'No valid updates provided' })
  }

  // Update the app
  const updatedApp = await App.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true }
  )

  // Update user stats
  await updateUserStats(app.creator.toString())

  return createSuccessResponse({
    message: 'Stats updated successfully',
    stats: updatedApp?.stats
  })
})