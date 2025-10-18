import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App, User } from '@/models'
import { withErrorHandler, createSuccessResponse } from '@/lib/api-handler'
import { validateSchema, PaginationSchema } from '@/lib/validations'
import { NotFoundError } from '@/lib/errors'

interface RouteContext {
  params: { id: string }
}

// GET /api/users/[id]/apps - Get apps created by a user
export const GET = withErrorHandler(async (req: NextRequest, context: RouteContext) => {
  await connectDB()

  const { id } = context.params
  const { searchParams } = new URL(req.url)
  const queryParams = Object.fromEntries(searchParams.entries())
  
  const { page, limit } = validateSchema(PaginationSchema, queryParams)
  const status = searchParams.get('status') || 'published'

  // Check if user exists
  const user = await User.findById(id)
  if (!user) {
    throw new NotFoundError('User not found')
  }

  // Build query - only show published apps for public access
  const query: any = { creator: id }
  
  // Allow filtering by status for the user themselves (would need auth check)
  if (status === 'published') {
    query.status = 'published'
  }

  // Execute query with pagination
  const skip = (page - 1) * limit
  
  const [apps, totalCount] = await Promise.all([
    App.find(query)
      .populate('creator', 'username displayName avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    App.countDocuments(query)
  ])

  const totalPages = Math.ceil(totalCount / limit)

  return createSuccessResponse({
    apps,
    user: {
      _id: user._id,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar
    },
    pagination: {
      currentPage: page,
      totalPages,
      totalCount,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  })
})