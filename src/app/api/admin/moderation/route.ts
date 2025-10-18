import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { ContentModerationItem, AdminActivity } from '@/models'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 403 }
      )
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const priority = searchParams.get('priority')

    // Build filter
    const filter: any = {}
    if (status) filter.status = status
    if (type) filter.type = type
    if (priority) filter.priority = priority

    const skip = (page - 1) * limit

    const [items, total] = await Promise.all([
      ContentModerationItem.find(filter)
        .populate('submittedBy', 'username displayName avatar')
        .populate('moderatedBy', 'username displayName')
        .sort({ priority: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ContentModerationItem.countDocuments(filter)
    ])

    return NextResponse.json({
      success: true,
      data: {
        items,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    })

  } catch (error) {
    console.error('Moderation fetch error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch moderation items' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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
    const { type, entityId, title, description, priority = 'medium' } = body

    if (!type || !entityId || !title || !description) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Missing required fields' } },
        { status: 400 }
      )
    }

    const moderationItem = new ContentModerationItem({
      type,
      entityId,
      title,
      description,
      submittedBy: session.user.id,
      priority,
      status: 'pending'
    })

    await moderationItem.save()

    return NextResponse.json({
      success: true,
      data: moderationItem
    })

  } catch (error) {
    console.error('Moderation creation error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create moderation item' } },
      { status: 500 }
    )
  }
}