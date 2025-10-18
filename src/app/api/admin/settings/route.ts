import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { SystemSettings, AdminActivity } from '@/models'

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
    const category = searchParams.get('category')

    const filter: any = {}
    if (category) filter.category = category

    const settings = await SystemSettings.find(filter)
      .populate('updatedBy', 'username displayName')
      .sort({ category: 1, key: 1 })

    return NextResponse.json({
      success: true,
      data: settings
    })

  } catch (error) {
    console.error('Settings fetch error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch settings' } },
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
    const { category, key, value, description, type, isPublic = false } = body

    if (!category || !key || value === undefined || !description || !type) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Missing required fields' } },
        { status: 400 }
      )
    }

    // Check if setting already exists
    const existingSetting = await SystemSettings.findOne({ key })
    if (existingSetting) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'Setting key already exists' } },
        { status: 409 }
      )
    }

    const setting = new SystemSettings({
      category,
      key,
      value,
      description,
      type,
      isPublic,
      updatedBy: session.user.id
    })

    await setting.save()

    // Log admin activity
    const adminActivity = new AdminActivity({
      admin: session.user.id,
      action: 'update_settings',
      entityType: 'settings',
      entityId: setting._id,
      details: {
        newValue: { key, value, category },
        notes: `Created new setting: ${key}`
      },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown'
    })

    await adminActivity.save()

    return NextResponse.json({
      success: true,
      data: setting
    })

  } catch (error) {
    console.error('Settings creation error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create setting' } },
      { status: 500 }
    )
  }
}