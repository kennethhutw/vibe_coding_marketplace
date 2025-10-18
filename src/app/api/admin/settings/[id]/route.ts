import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { SystemSettings, AdminActivity } from '@/models'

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
    const { value, description, isPublic } = body

    const setting = await SystemSettings.findById(params.id)
    if (!setting) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Setting not found' } },
        { status: 404 }
      )
    }

    const previousValue = setting.value

    // Update setting
    if (value !== undefined) setting.value = value
    if (description !== undefined) setting.description = description
    if (isPublic !== undefined) setting.isPublic = isPublic
    setting.updatedBy = session.user.id

    await setting.save()

    // Log admin activity
    const adminActivity = new AdminActivity({
      admin: session.user.id,
      action: 'update_settings',
      entityType: 'settings',
      entityId: setting._id,
      details: {
        previousValue: { value: previousValue },
        newValue: { value: setting.value },
        notes: `Updated setting: ${setting.key}`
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
    console.error('Settings update error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update setting' } },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin access required' } },
        { status: 403 }
      )
    }

    await connectDB()

    const setting = await SystemSettings.findById(params.id)
    if (!setting) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Setting not found' } },
        { status: 404 }
      )
    }

    await SystemSettings.findByIdAndDelete(params.id)

    // Log admin activity
    const adminActivity = new AdminActivity({
      admin: session.user.id,
      action: 'update_settings',
      entityType: 'settings',
      entityId: setting._id,
      details: {
        previousValue: { key: setting.key, value: setting.value },
        notes: `Deleted setting: ${setting.key}`
      },
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown'
    })

    await adminActivity.save()

    return NextResponse.json({
      success: true,
      data: { message: 'Setting deleted successfully' }
    })

  } catch (error) {
    console.error('Settings deletion error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to delete setting' } },
      { status: 500 }
    )
  }
}