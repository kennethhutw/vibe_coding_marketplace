import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App } from '@/models'
import { withErrorHandler, createSuccessResponse } from '@/lib/api-handler'

// GET /api/apps/featured - Get featured apps for homepage
export const GET = withErrorHandler(async (req: NextRequest) => {
  await connectDB()

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') || 'all'
  const limit = parseInt(searchParams.get('limit') || '5')

  const baseQuery = { status: 'published' }

  let apps: any[] = []

  switch (type) {
    case 'popular':
      // Most popular apps (by downloads and views)
      apps = await App.find(baseQuery)
        .populate('creator', 'username displayName avatar')
        .sort({ 'stats.downloads': -1, 'stats.views': -1 })
        .limit(limit)
        .lean()
      break

    case 'newest':
      // Newest apps
      apps = await App.find(baseQuery)
        .populate('creator', 'username displayName avatar')
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean()
      break

    case 'top-rated':
      // Top rated apps (minimum 5 reviews)
      apps = await App.find({
        ...baseQuery,
        'stats.reviewCount': { $gte: 5 }
      })
        .populate('creator', 'username displayName avatar')
        .sort({ 'stats.rating': -1, 'stats.reviewCount': -1 })
        .limit(limit)
        .lean()
      break

    case 'trending':
      // Trending apps (high activity in last 30 days)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      
      apps = await App.find({
        ...baseQuery,
        createdAt: { $gte: thirtyDaysAgo }
      })
        .populate('creator', 'username displayName avatar')
        .sort({ 'stats.views': -1, 'stats.downloads': -1 })
        .limit(limit)
        .lean()
      break

    case 'all':
    default:
      // Get a mix of different types
      const [popular, newest, topRated] = await Promise.all([
        App.find(baseQuery)
          .populate('creator', 'username displayName avatar')
          .sort({ 'stats.downloads': -1 })
          .limit(Math.ceil(limit / 3))
          .lean(),
        App.find(baseQuery)
          .populate('creator', 'username displayName avatar')
          .sort({ createdAt: -1 })
          .limit(Math.ceil(limit / 3))
          .lean(),
        App.find({
          ...baseQuery,
          'stats.reviewCount': { $gte: 3 }
        })
          .populate('creator', 'username displayName avatar')
          .sort({ 'stats.rating': -1 })
          .limit(Math.ceil(limit / 3))
          .lean()
      ])

      // Combine and deduplicate
      const allApps = [...popular, ...newest, ...topRated]
      const uniqueApps = allApps.filter((app, index, self) => 
        index === self.findIndex(a => a._id.toString() === app._id.toString())
      )
      
      apps = uniqueApps.slice(0, limit)
      break
  }

  return createSuccessResponse({
    apps,
    type,
    count: apps.length
  })
})