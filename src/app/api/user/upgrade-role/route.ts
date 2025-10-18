import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import User from '@/models/User'
import { z } from 'zod'

const upgradeRoleSchema = z.object({
  targetRole: z.enum(['creator']),
  reason: z.string().min(10).max(500).optional()
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = upgradeRoleSchema.parse(body)

    await connectDB()

    const user = await User.findById(session.user.id)
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Check if user is already a creator or admin
    if (user.role === 'creator' || user.role === 'admin') {
      return NextResponse.json(
        { error: 'User already has creator privileges or higher' },
        { status: 400 }
      )
    }

    // For now, automatically approve creator role upgrade
    // In a real application, this might require admin approval
    user.role = validatedData.targetRole
    await user.save()

    return NextResponse.json({
      success: true,
      message: `Role upgraded to ${validatedData.targetRole} successfully`,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        role: user.role
      }
    })

  } catch (error) {
    console.error('Role upgrade error:', error)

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