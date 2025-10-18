import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { Review, App } from '@/models'
import { withErrorHandler, withAuth, createSuccessResponse } from '@/lib/api-handler'
import { validateSchema, ReviewCreateSchema } from '@/lib/validations'
import { NotFoundError, AuthorizationError } from '@/lib/errors'

interface RouteContext {
  params: { id: string }
}

// GET /api/reviews/[id] - Get single review
export const GET = withErrorHandler(async (req: NextRequest, context: RouteContext) => {
  await connectDB()

  const { id } = context.params

  const review = await Review.findById(id)
    .populate('user', 'username displayName avatar')
    .populate('app', 'title description media.logo')
    .lean()

  if (!review) {
    throw new NotFoundError('Review not found')
  }

  return createSuccessResponse(review)
})

// PUT /api/reviews/[id] - Update review (requires authentication and ownership)
export const PUT = withAuth(async (req: NextRequest, context: RouteContext) => {
  await connectDB()

  const { id } = context.params
  const body = await req.json()
  const user = (req as any).user

  // Find the review
  const review = await Review.findById(id)
  if (!review) {
    throw new NotFoundError('Review not found')
  }

  // Check ownership (only reviewer or admin can update)
  if (review.user.toString() !== user.id && user.role !== 'admin') {
    throw new AuthorizationError('You can only update your own reviews')
  }

  // Validate update data (partial schema)
  const allowedFields = ['rating', 'title', 'content', 'pros', 'cons']
  const updateData: any = {}
  
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updateData[field] = body[field]
    }
  }

  // Validate the update data
  if (Object.keys(updateData).length > 0) {
    validateSchema(ReviewCreateSchema.partial(), updateData)
  }

  // Update the review
  const updatedReview = await Review.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  ).populate('user', 'username displayName avatar')
    .populate('app', 'title description media.logo')

  // If rating was updated, recalculate app rating
  if (updateData.rating !== undefined) {
    const reviews = await Review.find({ app: review.app, status: 'published' })
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0)
    const averageRating = totalRating / reviews.length
    
    await App.findByIdAndUpdate(review.app, {
      'stats.rating': averageRating,
      'stats.reviewCount': reviews.length
    })
  }

  return createSuccessResponse(updatedReview)
})

// DELETE /api/reviews/[id] - Delete review (requires authentication and ownership)
export const DELETE = withAuth(async (req: NextRequest, context: RouteContext) => {
  await connectDB()

  const { id } = context.params
  const user = (req as any).user

  // Find the review
  const review = await Review.findById(id)
  if (!review) {
    throw new NotFoundError('Review not found')
  }

  // Check ownership (only reviewer or admin can delete)
  if (review.user.toString() !== user.id && user.role !== 'admin') {
    throw new AuthorizationError('You can only delete your own reviews')
  }

  // Delete the review
  await Review.findByIdAndDelete(id)

  // Recalculate app rating
  const reviews = await Review.find({ app: review.app, status: 'published' })
  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0)
  const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0
  
  await App.findByIdAndUpdate(review.app, {
    'stats.rating': averageRating,
    'stats.reviewCount': reviews.length
  })

  return createSuccessResponse({ message: 'Review deleted successfully' })
})