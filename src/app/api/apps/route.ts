import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App } from '@/models'
import { withErrorHandler, withAuth, createSuccessResponse } from '@/lib/api-handler'
import { validateSchema, AppCreateSchema, AppDraftSchema, AppFilterSchema, PaginationSchema } from '@/lib/validations'
import { NotFoundError, ValidationError } from '@/lib/errors'

// GET /api/apps - Get all apps with filtering and pagination
export const GET = withErrorHandler(async (req: NextRequest) => {

  try {
    await connectDB()

    const { searchParams } = new URL(req.url)
    const queryParams = Object.fromEntries(searchParams.entries())

    // Validate pagination and filters
    const { page, limit } = validateSchema(PaginationSchema, queryParams)
    const filters = validateSchema(AppFilterSchema, queryParams)

    // Build MongoDB query
    const query: any = { status: 'published' }

    // Apply filters
    if (filters.category) {
      query.category = filters.category
    }

    if (filters.tags && filters.tags.length > 0) {
      query.tags = { $in: filters.tags }
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query['pricing.price'] = {}
      if (filters.minPrice !== undefined) {
        query['pricing.price'].$gte = filters.minPrice
      }
      if (filters.maxPrice !== undefined) {
        query['pricing.price'].$lte = filters.maxPrice
      }
    }

    if (filters.rating) {
      query['stats.rating'] = { $gte: filters.rating }
    }

    if (filters.pricingTypes && filters.pricingTypes.length > 0) {
      query['pricing.type'] = { $in: filters.pricingTypes }
    }

    if (filters.search) {
      query.$text = { $search: filters.search }
    }

    // Build sort options
    let sort: any = { createdAt: -1 } // Default sort by newest

    switch (filters.sortBy) {
      case 'popular':
        sort = { 'stats.downloads': -1, 'stats.views': -1 }
        break
      case 'rating':
        sort = { 'stats.rating': -1, 'stats.reviewCount': -1 }
        break
      case 'price':
        sort = { 'pricing.price': 1 }
        break
      case 'newest':
      default:
        sort = { createdAt: -1 }
        break
    }

    // Execute query with pagination
    const skip = (page - 1) * limit

    const [apps, totalCount] = await Promise.all([
      App.find(query)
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
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    })
  } catch (error) {
    console.log("APPs error ==================", error);
  }
})

// POST /api/apps - Create new app (requires authentication)
export const POST = withAuth(async (req: NextRequest) => {
  await connectDB()

  const body = await req.json()
  const isDraft = body.status === 'draft' || !body.status

  console.log("apps create ========", body);
  // Use different validation schema based on whether it's a draft
  /*  const validatedData = isDraft
     ? validateSchema(AppDraftSchema, body)
     : validateSchema(AppCreateSchema, body) */

  // Get user from request context
  const user = (req as any).user

  // Create new app
  const app = new App({
    ...body,
    creator: user.id,
    status: isDraft ? 'draft' : 'published'
  })

  await app.save()

  // Populate creator info for response
  await app.populate('creator', 'username displayName avatar')

  return createSuccessResponse({ app }, 201)
})