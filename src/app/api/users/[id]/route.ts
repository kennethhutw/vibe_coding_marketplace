import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { User } from '@/models'
import { withErrorHandler, createSuccessResponse } from '@/lib/api-handler'
import { NotFoundError } from '@/lib/errors'

interface RouteContext {
  params: { id: string }
}

// GET /api/users/[id] - Get user profile
export const GET = withErrorHandler(async (req: NextRequest, context: RouteContext) => {
  await connectDB()

  const { id } = context.params

  const user = await User.findById(id)
    .select('-password') // Exclude password
    .lean()

  if (!user) {
    throw new NotFoundError('User not found')
  }

  // Filter sensitive information based on privacy settings
  const publicUser = {
    _id: user._id,
    username: user.username,
    displayName: user.displayName,
    avatar: user.avatar,
    role: user.role,
    profile: {
      bio: user.profile.bio,
      website: user.profile.website,
      socialLinks: user.profile.socialLinks,
      skills: user.profile.skills,
      location: user.profile.location
    },
    stats: user.preferences.privacy.showStats ? user.stats : {
      appsCreated: user.stats.appsCreated,
      rating: user.stats.rating,
      reviewCount: user.stats.reviewCount
    },
    createdAt: user.createdAt
  }

  // Only show email if privacy setting allows
  if (user.preferences.privacy.showEmail) {
    (publicUser as any).email = user.email
  }

  return createSuccessResponse(publicUser)
})