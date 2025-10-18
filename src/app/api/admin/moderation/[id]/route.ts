import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { ContentModerationItem, AdminActivity, App, Auction } from '@/models'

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

    if (!action || !['approve', 'reject', 'flag'].includes(action)) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid action' } },
        { status: 400 }
      )
    }

    const moderationItem = await ContentModerationItem.findById(params.id)
    if (!moderationItem) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Moderation item not found' } },
        { status: 404 }
      )
    }

    const previousStatus = moderationItem.status

    // Update moderation item
    moderationItem.status = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'flagged'
    moderationItem.moderatedBy = session.user.id
    moderationItem.moderatedAt = new Date()
    
    if (action === 'reject' && reason) {
      moderationItem.rejectionReason = reason
    }

    await moderationItem.save()

    // Update the actual entity based on moderation decision
    if (action === 'approve') {
      if (moderationItem.type === 'app') {
        await App.findByIdAndUpdate(moderationItem.entityId, { status: 'published' })
      } else if (moderationItem.type === 'auction') {
        await Auction.findByIdAndUpdate(moderationItem.entityId, { status: 'active' })
      }
    } else if (action === 'reject') {
      if (moderationItem.type === 'app') {
        await App.findByIdAndUpdate(moderationItem.entityId, { status: 'suspended' })
      } else if (moderationItem.type === 'auction') {
        await Auction.findByIdAndUpdate(moderationItem.entityId, { status: 'cancelled' })
      }
    }

    // Log admin activity
    const adminActivity = new AdminActivity({
      admin: session.user.id,
      action: 'moderate_content',
      entityType: moderationItem.type,
      entityId: moderationItem.entityId,
      details: {
        previousValue: previousStatus,
        newValue: moderationItem.status,
        reason,
        notes
      },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown'
    })

    await adminActivity.save()

    return NextResponse.json({
      success: true,
      data: moderationItem
    })

  } catch (error) {
    console.error('Moderation update error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update moderation item' } },
      { status: 500 }
    )
  }
}