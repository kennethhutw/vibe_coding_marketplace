import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { User, App, Auction, Transaction, Dispute, ContentModerationItem } from '@/models'
import { AdminStats } from '@/types'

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

    // Get today's date range
    const today = new Date()
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000)

    // Fetch admin statistics
    const [
      totalUsers,
      totalApps,
      totalAuctions,
      totalTransactions,
      pendingReviews,
      activeDisputes,
      newUsersToday,
      newAppsToday,
      completedAuctionsToday,
      revenueData
    ] = await Promise.all([
      User.countDocuments(),
      App.countDocuments(),
      Auction.countDocuments(),
      Transaction.countDocuments(),
      ContentModerationItem.countDocuments({ status: 'pending' }),
      Dispute.countDocuments({ status: { $in: ['open', 'investigating'] } }),
      User.countDocuments({ createdAt: { $gte: startOfDay, $lt: endOfDay } }),
      App.countDocuments({ createdAt: { $gte: startOfDay, $lt: endOfDay } }),
      Auction.countDocuments({ 
        status: 'ended',
        endTime: { $gte: startOfDay, $lt: endOfDay }
      }),
      Transaction.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
      ])
    ])

    const totalRevenue = revenueData[0]?.totalRevenue || 0

    const stats: AdminStats = {
      totalUsers,
      totalApps,
      totalAuctions,
      totalTransactions,
      totalRevenue,
      pendingReviews,
      activeDisputes,
      newUsersToday,
      newAppsToday,
      completedAuctionsToday
    }

    return NextResponse.json({
      success: true,
      data: stats
    })

  } catch (error) {
    console.error('Admin stats error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch admin stats' } },
      { status: 500 }
    )
  }
}