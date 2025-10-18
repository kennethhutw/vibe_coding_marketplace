import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Notification from '@/models/Notification'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const type = searchParams.get('type')
    const unreadOnly = searchParams.get('unread') === 'true'

    const query: any = { user: session.user.id }
    
    if (type) {
      query.type = type
    }
    
    if (unreadOnly) {
      query.isRead = false
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .lean()

    const total = await Notification.countDocuments(query)
    const unreadCount = await Notification.countDocuments({
      user: session.user.id,
      isRead: false
    })

    return NextResponse.json({
      success: true,
      notifications: notifications.map(n => ({
        id: n._id.toString(),
        type: n.type,
        title: n.title,
        message: n.message,
        isRead: n.isRead,
        priority: n.priority,
        actionUrl: n.actionUrl,
        actionLabel: n.actionLabel,
        relatedItem: n.relatedItem,
        createdAt: n.createdAt
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      unreadCount
    })
  } catch (error) {
    console.error('Failed to fetch notifications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { type, title, message, priority = 'medium', actionUrl, actionLabel, relatedItem } = body

    await connectDB()

    const notification = new Notification({
      user: session.user.id,
      type,
      title,
      message,
      priority,
      actionUrl,
      actionLabel,
      relatedItem
    })

    await notification.save()

    return NextResponse.json({
      success: true,
      notification: {
        id: notification._id.toString(),
        type: notification.type,
        title: notification.title,
        message: notification.message,
        isRead: notification.isRead,
        priority: notification.priority,
        actionUrl: notification.actionUrl,
        actionLabel: notification.actionLabel,
        relatedItem: notification.relatedItem,
        createdAt: notification.createdAt
      }
    })
  } catch (error) {
    console.error('Failed to create notification:', error)
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    )
  }
}