import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App } from '@/models'
import { withErrorHandler, createSuccessResponse } from '@/lib/api-handler'
import { validateSchema, PaginationSchema } from '@/lib/validations'

// GET /api/apps/search - Advanced search functionality
export const GET = withErrorHandler(async (req: NextRequest) => {
  await connectDB()

  const { searchParams } = new URL(req.url)
  const queryParams = Object.fromEntries(searchParams.entries())
  
  const { page, limit } = validateSchema(PaginationSchema, queryParams)
  const searchTerm = searchParams.get('q')
  const category = searchParams.get('category')
  const tags = searchParams.get('tags')?.split(',').filter(Boolean)
  const minRating = searchParams.get('minRating') ? parseFloat(searchParams.get('minRating')!) : undefined
  const sortBy = searchParams.get('sortBy') || 'relevance'

  if (!searchTerm) {
    return createSuccessResponse({
      apps: [],
      pagination: {
        currentPage: 1,
        totalPages: 0,
        totalCount: 0,
        hasNext: false,
        hasPrev: false
      }
    })
  }

  // Build search query
  const query: any = {
    status: 'published',
    $text: { $search: searchTerm }
  }

  // Apply additional filters
  if (category) {
    query.category = category
  }

  if (tags && tags.length > 0) {
    query.tags = { $in: tags }
  }

  if (minRating !== undefined) {
    query['stats.rating'] = { $gte: minRating }
  }

  // Build sort options
  let sort: any = { score: { $meta: 'textScore' } } // Default relevance sort
  
  switch (sortBy) {
    case 'popular':
      sort = { 'stats.downloads': -1, 'stats.views': -1 }
      break
    case 'rating':
      sort = { 'stats.rating': -1, 'stats.reviewCount': -1 }
      break
    case 'newest':
      sort = { createdAt: -1 }
      break
    case 'relevance':
    default:
      sort = { score: { $meta: 'textScore' } }
      break
  }

  // Execute search with pagination
  const skip = (page - 1) * limit
  
  const [apps, totalCount] = await Promise.all([
    App.find(query, { score: { $meta: 'textScore' } })
      .populate('creator', 'username displayName avatar stats.rating')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    App.countDocuments(query)
  ])

  const totalPages = Math.ceil(totalCount / limit)

  return createSuccessResponse({
    apps,
    searchTerm,
    pagination: {
      currentPage: page,
      totalPages,
      totalCount,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  })
})