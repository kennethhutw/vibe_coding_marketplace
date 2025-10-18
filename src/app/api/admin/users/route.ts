import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { User, App, Auction, Transaction, Dispute } from '@/models'
import { UserManagement } from '@/types'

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
    const search = searchParams.get('search')
    const role = searchParams.get('role')
    const status = searchParams.get('status')

    // Build filter
    const filter: any = {}
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { displayName: { $regex: search, $options: 'i' } }
      ]
    }
    if (role) filter.role = role

    const skip = (page - 1) * limit

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const total = await User.countDocuments(filter)

    // Get additional stats for each user
    const userManagementData: UserManagement[] = await Promise.all(
      users.map(async (user) => {
        const [
          totalApps,
          totalBids,
          totalWins,
          totalSpent,
          totalEarned,
          disputeCount
        ] = await Promise.all([
          App.countDocuments({ creator: user._id }),
          Auction.countDocuments({ 'bids.bidder': user._id }),
          Auction.countDocuments({ winner: user._id }),
          Transaction.aggregate([
            { $match: { user: user._id, type: { $in: ['auction_payment', 'investment'] } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
          ]).then(result => result[0]?.total || 0),
          Transaction.aggregate([
            { $match: { 'relatedEntity.id': { $in: await App.find({ creator: user._id }).distinct('_id') } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
          ]).then(result => result[0]?.total || 0),
          Dispute.countDocuments({ $or: [{ initiator: user._id }, { respondent: user._id }] })
        ])

        return {
          user: user.toObject(),
          stats: {
            totalApps,
            totalBids,
            totalWins,
            totalSpent,
            totalEarned,
            disputeCount,
            warningCount: 0 // TODO: Implement warning system
          },
          flags: [], // TODO: Implement flag system
          lastActivity: user.updatedAt,
          accountStatus: 'active' as const // TODO: Implement account status
        }
      })
    )

    return NextResponse.json({
      success: true,
      data: {
        users: userManagementData,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    })

  } catch (error) {
    console.error('User management fetch error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch users' } },
      { status: 500 }
    )
  }
}