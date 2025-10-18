import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import User from '@/models/User'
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

    const user = await User.findById(userId).select('preferences')
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User not found' } },
        { status: 404 }
      )
    }

    // Merge with default preferences
    const defaultPreferences = {
      notifications: {
        email: true,
        push: true,
        marketing: false,
        auctionUpdates: true,
        bidOutbid: true,
        auctionWon: true,
        watchlistAlerts: true,
        priceChanges: false,
        newMessages: true,
        systemUpdates: true
      },
      privacy: {
        showEmail: false,
        showStats: true,
        showBidHistory: false,
        showWonProjects: true,
        allowDirectMessages: true,
        profileVisibility: 'public' as const
      },
      display: {
        theme: 'light' as const,
        language: 'zh-TW' as const,
        currency: 'USD' as const,
        timezone: 'Asia/Taipei',
        itemsPerPage: 20,
        compactView: false
      },
      account: {
        twoFactorEnabled: false,
        loginNotifications: true,
        sessionTimeout: 480, // 8 hours
        autoLogout: true
      }
    }

    const preferences = {
      notifications: { ...defaultPreferences.notifications, ...user.preferences?.notifications },
      privacy: { ...defaultPreferences.privacy, ...user.preferences?.privacy },
      display: { ...defaultPreferences.display, ...user.preferences?.display },
      account: { ...defaultPreferences.account, ...user.preferences?.account }
    }

    return NextResponse.json({
      success: true,
      preferences
    })

  } catch (error) {
    console.error('Get preferences error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch preferences' } },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    const preferences = await request.json()

    // Validate preferences structure
    const validSections = ['notifications', 'privacy', 'display', 'account']
    const providedSections = Object.keys(preferences)
    
    if (!providedSections.every(section => validSections.includes(section))) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid preferences structure' } },
        { status: 400 }
      )
    }

    await connectDB()
    const userId = new ObjectId(session.user.id)

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { preferences } },
      { new: true, runValidators: true }
    ).select('preferences')

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User not found' } },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      preferences: updatedUser.preferences
    })

  } catch (error) {
    console.error('Update preferences error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update preferences' } },
      { status: 500 }
    )
  }
}