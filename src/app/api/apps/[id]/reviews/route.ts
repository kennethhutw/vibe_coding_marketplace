import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App, Review } from '@/models'
import { withErrorHandler, withAuth, createSuccessResponse } from '@/lib/api-handler'
import { validateSchema, ReviewCreateSchema, PaginationSchema } from '@/lib/validations'
import { NotFoundError, ConflictError } from '@/lib/errors'

interface RouteContext {
  params: { id: string }
}

// GET /api/apps/[id]/reviews - Get reviews for an app
export const GET = withErrorHandler(async (req: NextRequest, context: RouteContext) => {
  await connectDB()

  const { id } = context.params
  const { searchParams } = new URL(req.url)
  const queryParams = Object.fromEntries(searchParams.entries())
  
  const { page, limit } = validateSchema(PaginationSchema, queryParams)

  // Check if app exists
  const app = await App.findById(id)
  if (!app) {
    throw new NotFoundError('App not found')
  }

  // Get reviews with pagination
  const skip = (page - 1) * limit
  
  const [reviews, totalCount] = await Promise.all([
    Review.find({ app: id, status: 'published' })
      .populate('user', 'username displayName avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments({ app: id, status: 'published' })
  ])

  const totalPages = Math.ceil(totalCount / limit)

  return createSuccessResponse({
    reviews,
    pagination: {
      currentPage: page,
      totalPages,
      totalCount,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  })
})

// POST /api/apps/[id]/reviews - Create a review for an app
export const POST = withAuth(async (req: NextRequest, context: RouteContext) => {
  await connectDB()

  const { id } = context.params
  const body = await req.json()
  const validatedData = validateSchema(ReviewCreateSchema, { ...body, appId: id })
  const user = (req as any).user

  // Check if app exists
  const app = await App.findById(id)
  if (!app) {
    throw new NotFoundError('App not found')
  }

  // Check if user already reviewed this app
  const existingReview = await Review.findOne({ app: id, user: user.id })
  if (existingReview) {
    throw new ConflictError('You have already reviewed this app')
  }

  // Create the review
  const review = new Review({
    app: id,
    user: user.id,
    rating: validatedData.rating,
    title: validatedData.title,
    content: validatedData.content,
    pros: validatedData.pros,
    cons: validatedData.cons
  })

  await review.save()

  // Update app rating statistics
  const reviews = await Review.find({ app: id, status: 'published' })
  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0)
  const averageRating = totalRating / reviews.length
  
  await App.findByIdAndUpdate(id, {
    'stats.rating': averageRating,
    'stats.reviewCount': reviews.length
  })

  // Populate user info for response
  await review.populate('user', 'username displayName avatar')

  return createSuccessResponse(review, 201)
})