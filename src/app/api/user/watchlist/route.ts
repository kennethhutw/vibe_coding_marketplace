import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Watchlist from '@/models/Watchlist'
import App from '@/models/App'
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

    // Build aggregation pipeline
    const pipeline = [
      { $match: { user: userId } },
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
        $lookup: {
          from: 'auctions',
          let: { appId: '$app' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$app', '$$appId'] },
                status: { $in: ['pending', 'active'] }
              }
            },
            { $sort: { createdAt: -1 } },
            { $limit: 1 }
          ],
          as: 'auction'
        }
      },
      {
        $addFields: {
          auction: { $arrayElemAt: ['$auction', 0] }
        }
      }
    ]

    // Apply filters
    if (filter === 'apps') {
      pipeline.push({ $match: { auction: { $exists: false } } })
    } else if (filter === 'auctions') {
      pipeline.push({ $match: { auction: { $exists: true } } })
    }

    // Add projection and pagination
    pipeline.push(
      {
        $project: {
          _id: 1,
          app: {
            _id: '$appDetails._id',
            title: '$appDetails.title',
            description: '$appDetails.description',
            logo: '$appDetails.media.logo',
            category: '$appDetails.category',
            stats: '$appDetails.stats',
            pricing: '$appDetails.pricing'
          },
          auction: {
            _id: '$auction._id',
            status: '$auction.status',
            currentBid: '$auction.currentBid',
            endTime: '$auction.endTime',
            bidCount: '$auction.bidCount'
          },
          addedAt: 1,
          notifyOnAuction: 1,
          notifyOnPriceChange: 1
        }
      },
      { $sort: { addedAt: -1 } },
      { $skip: skip },
      { $limit: limit }
    )

    const items = await Watchlist.aggregate(pipeline)

    // Get total count
    const totalItems = await Watchlist.countDocuments({ user: userId })
    const totalPages = Math.ceil(totalItems / limit)

    return NextResponse.json({
      success: true,
      items,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit
      }
    })

  } catch (error) {
    console.error('Watchlist error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch watchlist' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    const { appId, notifyOnAuction = true, notifyOnPriceChange = false } = await request.json()

    if (!appId) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'App ID is required' } },
        { status: 400 }
      )
    }

    await connectDB()
    const userId = new ObjectId(session.user.id)
    const appObjectId = new ObjectId(appId)

    // Check if app exists
    const app = await App.findById(appObjectId)
    if (!app) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'App not found' } },
        { status: 404 }
      )
    }

    // Create or update watchlist item
    const watchlistItem = await Watchlist.findOneAndUpdate(
      { user: userId, app: appObjectId },
      {
        user: userId,
        app: appObjectId,
        notifyOnAuction,
        notifyOnPriceChange,
        addedAt: new Date()
      },
      { upsert: true, new: true }
    )

    return NextResponse.json({
      success: true,
      item: watchlistItem
    })

  } catch (error) {
    console.error('Add to watchlist error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to add to watchlist' } },
      { status: 500 }
    )
  }
}