import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { User, AdminActivity } from '@/models'

interface RouteParams {
  params: {
    id: string
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 403 }
      )
    }

    await connectDB()

    const body = await request.json()
    const { action, reason, notes } = body

    if (!action || !['suspend', 'activate', 'ban', 'promote', 'demote'].includes(action)) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid action' } },
        { status: 400 }
      )
    }

    const user = await User.findById(params.id)
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User not found' } },
        { status: 404 }
      )
    }

    // Prevent admin from modifying their own account
    if (user._id.toString() === session.user.id) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'Cannot modify your own account' } },
        { status: 403 }
      )
    }

    const previousRole = user.role
    const previousStatus = 'active' // TODO: Implement user status field

    // Apply action
    switch (action) {
      case 'promote':
        if (user.role === 'user') user.role = 'creator'
        else if (user.role === 'creator') user.role = 'admin'
        break
      case 'demote':
        if (user.role === 'admin') user.role = 'creator'
        else if (user.role === 'creator') user.role = 'user'
        break
      case 'suspend':
      case 'activate':
      case 'ban':
        // TODO: Implement user status field
        break
    }

    await user.save()

    // Log admin activity
    const adminActivity = new AdminActivity({
      admin: session.user.id,
      action: action === 'suspend' ? 'suspend_user' : 'moderate_content',
      entityType: 'user',
      entityId: user._id,
      details: {
        previousValue: { role: previousRole, status: previousStatus },
        newValue: { role: user.role, status: action },
        reason,
        notes
      },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown'
    })

    await adminActivity.save()

    return NextResponse.json({
      success: true,
      data: user
    })

  } catch (error) {
    console.error('User management error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update user' } },
      { status: 500 }
    )
  }
}