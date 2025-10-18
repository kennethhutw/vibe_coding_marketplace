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

  // Find creator by username
  const creator = await User.findOne({ 
    username,
    role: { $in: ['creator', 'admin'] }
  })
    .select('-password -preferences.notifications')
    .lean()

  if (!creator) {
    throw new AppError('Creator not found', 404, ErrorCodes.NOT_FOUND)
  }

  // Get creator's apps with basic info
  const apps = await App.find({ 
    creator: creator._id,
    status: 'published'
  })
    .select('title description media.logo stats category tags createdAt')
    .sort({ createdAt: -1 })
    .limit(6)
    .lean()

  // Calculate additional stats
  const totalApps = await App.countDocuments({ 
    creator: creator._id,
    status: 'published'
  })

  const creatorWithApps = {
    ...creator,
    recentApps: apps,
    totalPublishedApps: totalApps
  }

  return NextResponse.json({
    success: true,
    data: creatorWithApps
  })
})