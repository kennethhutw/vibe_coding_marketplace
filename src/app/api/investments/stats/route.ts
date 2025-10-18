import { NextRequest, NextResponse } from 'next/server'
import Investment from '@/models/Investment'
import App from '@/models/App'
import { connectDB } from '@/lib/db'

// GET /api/investments/stats - Get investment statistics
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const { searchParams } = new URL(request.url)
    const appId = searchParams.get('appId')

    if (appId) {
      // Get stats for specific app
      const [sponsorshipStats, investmentStats, recentInvestors] = await Promise.all([
        Investment.aggregate([
          { $match: { app: appId, type: 'sponsorship', status: 'completed' } },
          {
            $group: {
              _id: null,
              totalAmount: { $sum: '$amount' },
              count: { $sum: 1 }
            }
          }
        ]),
        Investment.aggregate([
          { $match: { app: appId, type: 'investment', status: 'completed' } },
          {
            $group: {
              _id: null,
              totalAmount: { $sum: '$amount' },
              count: { $sum: 1 }
            }
          }
        ]),
        Investment.find({ 
          app: appId, 
          status: 'completed',
          isAnonymous: false 
        })
          .populate('investor', 'username displayName avatar')
          .sort({ createdAt: -1 })
          .limit(10)
          .lean()
      ])

      const sponsorship = sponsorshipStats[0] || { totalAmount: 0, count: 0 }
      const investment = investmentStats[0] || { totalAmount: 0, count: 0 }

      return NextResponse.json({
        success: true,
        data: {
          appId,
          sponsorship,
          investment,
          total: {
            amount: sponsorship.totalAmount + investment.totalAmount,
            count: sponsorship.count + investment.count
          },
          recentInvestors
        }
      })
    } else {
      // Get platform-wide stats
      const [totalStats, topApps, recentInvestments] = await Promise.all([
        Investment.aggregate([
          { $match: { status: 'completed' } },
          {
            $group: {
              _id: '$type',
              totalAmount: { $sum: '$amount' },
              count: { $sum: 1 }
            }
          }
        ]),
        Investment.aggregate([
          { $match: { status: 'completed' } },
          {
            $group: {
              _id: '$app',
              totalAmount: { $sum: '$amount' },
              count: { $sum: 1 }
            }
          },
          { $sort: { totalAmount: -1 } },
          { $limit: 10 },
          {
            $lookup: {
              from: 'apps',
              localField: '_id',
              foreignField: '_id',
              as: 'app'
            }
          },
          { $unwind: '$app' }
        ]),
        Investment.find({ status: 'completed' })
          .populate('app', 'title media.logo')
          .populate('investor', 'username displayName avatar')
          .sort({ createdAt: -1 })
          .limit(20)
          .lean()
      ])

      const statsMap = totalStats.reduce((acc, stat) => {
        acc[stat._id] = stat
        return acc
      }, {} as any)

      return NextResponse.json({
        success: true,
        data: {
          sponsorship: statsMap.sponsorship || { totalAmount: 0, count: 0 },
          investment: statsMap.investment || { totalAmount: 0, count: 0 },
          total: {
            amount: totalStats.reduce((sum, stat) => sum + stat.totalAmount, 0),
            count: totalStats.reduce((sum, stat) => sum + stat.count, 0)
          },
          topApps,
          recentInvestments
        }
      })
    }
  } catch (error) {
    console.error('Error fetching investment stats:', error)
    return NextResponse.json(
      { success: false, error: { code: 'FETCH_ERROR', message: 'Failed to fetch investment statistics' } },
      { status: 500 }
    )
  }
}