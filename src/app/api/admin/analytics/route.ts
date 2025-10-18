import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { User, App, Auction, Transaction, Dispute } from '@/models'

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
    const period = searchParams.get('period') || '30d' // 7d, 30d, 90d, 1y
    const type = searchParams.get('type') || 'overview' // overview, users, apps, auctions, revenue

    // Calculate date range
    const now = new Date()
    let startDate: Date
    
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        break
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        break
      default: // 30d
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    let analyticsData: any = {}

    switch (type) {
      case 'users':
        // User analytics
        const userGrowth = await User.aggregate([
          { $match: { createdAt: { $gte: startDate } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ])

        const usersByRole = await User.aggregate([
          {
            $group: {
              _id: '$role',
              count: { $sum: 1 }
            }
          }
        ])

        analyticsData = {
          userGrowth,
          usersByRole,
          totalUsers: await User.countDocuments(),
          activeUsers: await User.countDocuments({ updatedAt: { $gte: startDate } })
        }
        break

      case 'apps':
        // App analytics
        const appGrowth = await App.aggregate([
          { $match: { createdAt: { $gte: startDate } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ])

        const appsByCategory = await App.aggregate([
          {
            $group: {
              _id: '$category',
              count: { $sum: 1 }
            }
          },
          { $sort: { count: -1 } }
        ])

        const appsByStatus = await App.aggregate([
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 }
            }
          }
        ])

        analyticsData = {
          appGrowth,
          appsByCategory,
          appsByStatus,
          totalApps: await App.countDocuments(),
          publishedApps: await App.countDocuments({ status: 'published' })
        }
        break

      case 'auctions':
        // Auction analytics
        const auctionActivity = await Auction.aggregate([
          { $match: { createdAt: { $gte: startDate } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 },
              totalValue: { $sum: '$currentBid' }
            }
          },
          { $sort: { _id: 1 } }
        ])

        const auctionsByStatus = await Auction.aggregate([
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
              totalValue: { $sum: '$currentBid' }
            }
          }
        ])

        analyticsData = {
          auctionActivity,
          auctionsByStatus,
          totalAuctions: await Auction.countDocuments(),
          activeAuctions: await Auction.countDocuments({ status: 'active' }),
          completedAuctions: await Auction.countDocuments({ status: 'ended' })
        }
        break

      case 'revenue':
        // Revenue analytics
        const revenueData = await Transaction.aggregate([
          { 
            $match: { 
              createdAt: { $gte: startDate },
              status: 'completed'
            } 
          },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              revenue: { $sum: '$amount' },
              fees: { $sum: '$fees.total' },
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ])

        const revenueByType = await Transaction.aggregate([
          { 
            $match: { 
              createdAt: { $gte: startDate },
              status: 'completed'
            } 
          },
          {
            $group: {
              _id: '$type',
              revenue: { $sum: '$amount' },
              count: { $sum: 1 }
            }
          }
        ])

        analyticsData = {
          revenueData,
          revenueByType,
          totalRevenue: await Transaction.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
          ]).then(result => result[0]?.total || 0)
        }
        break

      default: // overview
        const [
          totalUsers,
          totalApps,
          totalAuctions,
          totalRevenue,
          activeDisputes
        ] = await Promise.all([
          User.countDocuments(),
          App.countDocuments(),
          Auction.countDocuments(),
          Transaction.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
          ]).then(result => result[0]?.total || 0),
          Dispute.countDocuments({ status: { $in: ['open', 'investigating'] } })
        ])

        analyticsData = {
          overview: {
            totalUsers,
            totalApps,
            totalAuctions,
            totalRevenue,
            activeDisputes
          }
        }
    }

    return NextResponse.json({
      success: true,
      data: analyticsData
    })

  } catch (error) {
    console.error('Analytics fetch error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch analytics' } },
      { status: 500 }
    )
  }
}