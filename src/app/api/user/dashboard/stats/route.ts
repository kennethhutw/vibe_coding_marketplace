import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import User from '@/models/User'
import Auction from '@/models/Auction'
import Watchlist from '@/models/Watchlist'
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

    // Get user's bid statistics
    const bidStats = await Auction.aggregate([
      {
        $match: {
          'bids.bidder': userId
        }
      },
      {
        $group: {
          _id: null,
          totalBids: { $sum: { $size: '$bids' } },
          activeBids: {
            $sum: {
              $cond: [
                { $eq: ['$status', 'active'] },
                1,
                0
              ]
            }
          },
          wonAuctions: {
            $sum: {
              $cond: [
                { $eq: ['$winner', userId] },
                1,
                0
              ]
            }
          }
        }
      }
    ])

    // Get total spent amount
    const spentStats = await Auction.aggregate([
      {
        $match: {
          winner: userId,
          paymentStatus: 'completed'
        }
      },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: '$currentBid' }
        }
      }
    ])

    // Get watchlist count
    const watchlistCount = await Watchlist.countDocuments({ user: userId })

    // Get unread notifications count
    const unreadNotifications = await Notification.countDocuments({ 
      user: userId, 
      isRead: false 
    })

    const stats = {
      totalBids: bidStats[0]?.totalBids || 0,
      activeBids: bidStats[0]?.activeBids || 0,
      wonAuctions: bidStats[0]?.wonAuctions || 0,
      totalSpent: spentStats[0]?.totalSpent || 0,
      watchlistItems: watchlistCount,
      unreadNotifications: unreadNotifications
    }

    return NextResponse.json({
      success: true,
      stats
    })

  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch dashboard stats' } },
      { status: 500 }
    )
  }
}