import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Auction from '@/models/Auction'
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
    
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const filter = searchParams.get('filter') || 'all'
    
    const skip = (page - 1) * limit

    // Build match conditions
    const matchConditions: any = {
      'bids.bidder': userId
    }

    if (filter === 'active') {
      matchConditions.status = 'active'
    } else if (filter === 'won') {
      matchConditions.winner = userId
    } else if (filter === 'lost') {
      matchConditions.status = 'ended'
      matchConditions.winner = { $ne: userId }
    }

    // Get user's bids with auction details
    const pipeline = [
      { $match: matchConditions },
      { $unwind: '$bids' },
      { $match: { 'bids.bidder': userId } },
      {
        $lookup: {
          from: 'apps',
          localField: 'app',
          foreignField: '_id',
          as: 'appDetails'
        }
      },
      { $unwind: '$appDetails' },
      {
        $addFields: {
          isWinning: {
            $cond: [
              { $eq: ['$status', 'active'] },
              { $eq: ['$bids.bidder', { $arrayElemAt: [{ $slice: [{ $reverseArray: '$bids' }, 1] }, 0] }] },
              { $eq: ['$winner', userId] }
            ]
          }
        }
      },
      {
        $project: {
          _id: 1,
          auction: {
            _id: '$_id',
            title: '$title',
            app: {
              title: '$appDetails.title',
              logo: '$appDetails.media.logo'
            },
            status: '$status',
            endTime: '$endTime',
            currentBid: '$currentBid',
            winner: '$winner'
          },
          amount: '$bids.amount',
          timestamp: '$bids.timestamp',
          isWinning: '$isWinning'
        }
      },
      { $sort: { timestamp: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]

    const bids = await Auction.aggregate(pipeline)

    // Get total count for pagination
    const countPipeline = [
      { $match: matchConditions },
      { $unwind: '$bids' },
      { $match: { 'bids.bidder': userId } },
      { $count: 'total' }
    ]

    const countResult = await Auction.aggregate(countPipeline)
    const totalBids = countResult[0]?.total || 0
    const totalPages = Math.ceil(totalBids / limit)

    return NextResponse.json({
      success: true,
      bids,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalBids,
        itemsPerPage: limit
      }
    })

  } catch (error) {
    console.error('Bid history error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch bid history' } },
      { status: 500 }
    )
  }
}