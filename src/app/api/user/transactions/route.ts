import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Auction from '@/models/Auction'
import Investment from '@/models/Investment'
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
    const dateRange = searchParams.get('dateRange') || 'all'
    
    const skip = (page - 1) * limit

    // Build date filter
    let dateFilter = {}
    const now = new Date()
    if (dateRange === '30d') {
      dateFilter = { createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } }
    } else if (dateRange === '90d') {
      dateFilter = { createdAt: { $gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) } }
    } else if (dateRange === '1y') {
      dateFilter = { createdAt: { $gte: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) } }
    }

    // Get auction payments
    const auctionPayments = await Auction.aggregate([
      {
        $match: {
          winner: userId,
          paymentStatus: { $exists: true },
          ...dateFilter
        }
      },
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
        $project: {
          _id: 1,
          type: { $literal: 'auction_payment' },
          status: '$paymentStatus',
          amount: '$currentBid',
          currency: { $literal: 'USD' },
          description: {
            $concat: ['拍賣付款 - ', '$title']
          },
          relatedItem: {
            _id: '$_id',
            title: '$title',
            type: { $literal: 'auction' },
            image: '$appDetails.media.logo'
          },
          paymentMethod: '$paymentMethod',
          fees: '$fees',
          receiptUrl: '$receiptUrl',
          createdAt: '$endTime',
          completedAt: '$paymentCompletedAt'
        }
      }
    ])

    // Get investments and sponsorships
    const investments = await Investment.aggregate([
      {
        $match: {
          investor: userId,
          ...dateFilter
        }
      },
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
        $project: {
          _id: 1,
          type: '$type',
          status: '$status',
          amount: '$amount',
          currency: '$currency',
          description: {
            $concat: [
              { $cond: [{ $eq: ['$type', 'investment'] }, '投資 - ', '贊助 - '] },
              '$appDetails.title'
            ]
          },
          relatedItem: {
            _id: '$appDetails._id',
            title: '$appDetails.title',
            type: { $literal: 'app' },
            image: '$appDetails.media.logo'
          },
          paymentMethod: '$paymentMethod',
          fees: '$fees',
          receiptUrl: '$receiptUrl',
          createdAt: '$createdAt',
          completedAt: '$completedAt'
        }
      }
    ])

    // Combine all transactions
    let allTransactions = [...auctionPayments, ...investments]

    // Apply status filter
    if (filter !== 'all') {
      allTransactions = allTransactions.filter(t => t.status === filter)
    }

    // Sort by creation date
    allTransactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    // Apply pagination
    const totalTransactions = allTransactions.length
    const paginatedTransactions = allTransactions.slice(skip, skip + limit)
    const totalPages = Math.ceil(totalTransactions / limit)

    return NextResponse.json({
      success: true,
      transactions: paginatedTransactions,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalTransactions,
        itemsPerPage: limit
      }
    })

  } catch (error) {
    console.error('Transaction history error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch transaction history' } },
      { status: 500 }
    )
  }
}