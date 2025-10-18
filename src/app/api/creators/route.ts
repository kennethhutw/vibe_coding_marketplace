import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import User from '@/models/User'
import { withErrorHandler } from '@/lib/api-handler'

export const GET = withErrorHandler(async (request: NextRequest) => {
  await connectDB()

  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '12')
  const search = searchParams.get('search')
  const skills = searchParams.get('skills')?.split(',').filter(Boolean)
  const sortBy = searchParams.get('sortBy') || 'rating'

  // Build query for creators only
  const query: any = {
    role: { $in: ['creator', 'admin'] }
  }

  // Add search filter
  if (search) {
    query.$or = [
      { displayName: { $regex: search, $options: 'i' } },
      { username: { $regex: search, $options: 'i' } },
      { 'profile.bio': { $regex: search, $options: 'i' } }
    ]
  }

  // Add skills filter
  if (skills && skills.length > 0) {
    query['profile.skills'] = { $in: skills }
  }

  // Build sort options
  let sortOptions: any = {}
  switch (sortBy) {
    case 'rating':
      sortOptions = { 'stats.rating': -1, 'stats.reviewCount': -1 }
      break
    case 'popular':
      sortOptions = { 'stats.totalDownloads': -1 }
      break
    case 'newest':
      sortOptions = { createdAt: -1 }
      break
    case 'apps':
      sortOptions = { 'stats.appsCreated': -1 }
      break
    default:
      sortOptions = { 'stats.rating': -1 }
  }

  const skip = (page - 1) * limit

  const [creators, total] = await Promise.all([
    User.find(query)
      .select('-password -preferences.notifications -email')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(query)
  ])

  const totalPages = Math.ceil(total / limit)

  return NextResponse.json({
    success: true,
    data: {
      creators,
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