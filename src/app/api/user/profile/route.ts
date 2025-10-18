import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import User from '@/models/User'
import { z } from 'zod'

const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(50),
  profile: z.object({
    bio: z.string().max(500).optional(),
    website: z.string().url().optional().or(z.literal('')),
    location: z.string().max(100).optional(),
    socialLinks: z.object({
      github: z.string().optional(),
      twitter: z.string().optional(),
      linkedin: z.string().optional()
    }).optional(),
    skills: z.array(z.string()).max(20).optional()
  }).optional()
})

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    const user = await User.findById(session.user.id).select('-password')
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      user
    })

  } catch (error) {
    console.error('Profile fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Validate input
    const validatedData = updateProfileSchema.parse(body)

    await connectDB()

    const user = await User.findById(session.user.id)
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Update user fields
    user.displayName = validatedData.displayName

    if (validatedData.profile) {
      // Initialize profile if it doesn't exist
      if (!user.profile) {
        user.profile = {}
      }

      // Update profile fields
      if (validatedData.profile.bio !== undefined) {
        user.profile.bio = validatedData.profile.bio
      }
      
      if (validatedData.profile.website !== undefined) {
        user.profile.website = validatedData.profile.website || undefined
      }
      
      if (validatedData.profile.location !== undefined) {
        user.profile.location = validatedData.profile.location
      }
      
      if (validatedData.profile.skills !== undefined) {
        user.profile.skills = validatedData.profile.skills
      }
      
      if (validatedData.profile.socialLinks) {
        if (!user.profile.socialLinks) {
          user.profile.socialLinks = {}
        }
        
        const { github, twitter, linkedin } = validatedData.profile.socialLinks
        
        if (github !== undefined) {
          user.profile.socialLinks.github = github || undefined
        }
        if (twitter !== undefined) {
          user.profile.socialLinks.twitter = twitter || undefined
        }
        if (linkedin !== undefined) {
          user.profile.socialLinks.linkedin = linkedin || undefined
        }
      }
    }

    await user.save()

    // Return updated user (without password)
    const updatedUser = await User.findById(session.user.id).select('-password')

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    })

  } catch (error) {
    console.error('Profile update error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}