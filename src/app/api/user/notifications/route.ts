import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Notification from '@/models/Notification'
import { ObjectId } from 'mongodb'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    await connectDB()
    const userId = new ObjectId(session.user.id)
    
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const filter = searchParams.get('filter') || 'all'
    
    const skip = (page - 1) * limit

    // Build query conditions
    const queryConditions: any = { user: userId }

    if (filter === 'unread') {
      queryConditions.isRead = false
    } else if (filter === 'read') {
      queryConditions.isRead = true
    }

    // Get notifications
    const notifications = await Notification.find(queryConditions)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()

    // Get total count
    const totalNotifications = await Notification.countDocuments(queryConditions)
    const totalPages = Math.ceil(totalNotifications / limit)

    return NextResponse.json({
      success: true,
      notifications,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalNotifications,
        itemsPerPage: limit
      }
    })

  } catch (error) {
    console.error('Notifications error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch notifications' } },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    const { notificationIds } = await request.json()

    if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Notification IDs are required' } },
        { status: 400 }
      )
    }

    await connectDB()
    const userId = new ObjectId(session.user.id)

    const result = await Notification.deleteMany({
      _id: { $in: notificationIds.map(id => new ObjectId(id)) },
      user: userId
    })

    return NextResponse.json({
      success: true,
      deletedCount: result.deletedCount
    })

  } catch (error) {
    console.error('Delete notifications error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete notifications' } },
      { status: 500 }
    )
  }
}