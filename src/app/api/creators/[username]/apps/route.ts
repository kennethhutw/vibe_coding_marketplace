import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import User from '@/models/User'
import App from '@/models/App'
import { withErrorHandler } from '@/lib/api-handler'
import { AppError, ErrorCodes } from '@/lib/errors'

interface RouteParams {
  params: {
    username: string
  }
}

export const GET = withErrorHandler(async (request: NextRequest, context: RouteParams) => {
  await connectDB()

  const { username } = context.params
  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '12')
  const category = searchParams.get('category')
  const sortBy = searchParams.get('sortBy') || 'newest'

  // Find creator
  const creator = await User.findOne({ 
    username,
    role: { $in: ['creator', 'admin'] }
  }).select('_id').lean()

  if (!creator) {
    throw new AppError('Creator not found', 404, ErrorCodes.NOT_FOUND)
  }

  // Build query
  const query: any = {
    creator: creator._id,
    status: 'published'
  }

  if (category) {
    query.category = category
  }

  // Build sort options
  let sortOptions: any = {}
  switch (sortBy) {
    case 'newest':
      sortOptions = { createdAt: -1 }
      break
    case 'popular':
      sortOptions = { 'stats.downloads': -1 }
      break
    case 'rating':
      sortOptions = { 'stats.rating': -1, 'stats.reviewCount': -1 }
      break
    default:
      sortOptions = { createdAt: -1 }
  }

  const skip = (page - 1) * limit

  const [apps, total] = await Promise.all([
    App.find(query)
      .populate('creator', 'username displayName avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean(),
    App.countDocuments(query)
  ])

  const totalPages = Math.ceil(total / limit)

  return NextResponse.json({
    success: true,
    data: {
      apps,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }
  })
})