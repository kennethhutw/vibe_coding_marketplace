import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Notification from '@/models/Notification'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { notificationIds } = body

    if (!Array.isArray(notificationIds)) {
      return NextResponse.json(
        { error: 'notificationIds must be an array' },
        { status: 400 }
      )
    }

    await connectDB()

    const result = await Notification.updateMany(
      {
        _id: { $in: notificationIds },
        user: session.user.id
      },
      {
        isRead: true,
        readAt: new Date()
      }
    )

    const unreadCount = await Notification.countDocuments({
      user: session.user.id,
      isRead: false
    })

    return NextResponse.json({
      success: true,
      updatedCount: result.modifiedCount,
      unreadCount
    })
  } catch (error) {
    console.error('Failed to mark notifications as read:', error)
    return NextResponse.json(
      { error: 'Failed to mark notifications as read' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    // Mark all notifications as read for the user
    const result = await Notification.updateMany(
      {
        user: session.user.id,
        isRead: false
      },
      {
        isRead: true,
        readAt: new Date()
      }
    )

    return NextResponse.json({
      success: true,
      updatedCount: result.modifiedCount,
      unreadCount: 0
    })
  } catch (error) {
    console.error('Failed to mark all notifications as read:', error)
    return NextResponse.json(
      { error: 'Failed to mark all notifications as read' },
      { status: 500 }
    )
  }
}