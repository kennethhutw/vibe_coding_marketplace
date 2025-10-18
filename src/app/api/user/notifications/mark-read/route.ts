import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Notification from '@/models/Notification'
import { ObjectId } from 'mongodb'

export async function POST(request: NextRequest) {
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

    const result = await Notification.updateMany(
      {
        _id: { $in: notificationIds.map(id => new ObjectId(id)) },
        user: userId,
        isRead: false
      },
      {
        $set: {
          isRead: true,
          readAt: new Date()
        }
      }
    )

    return NextResponse.json({
      success: true,
      modifiedCount: result.modifiedCount
    })

  } catch (error) {
    console.error('Mark notifications as read error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to mark notifications as read' } },
      { status: 500 }
    )
  }
}