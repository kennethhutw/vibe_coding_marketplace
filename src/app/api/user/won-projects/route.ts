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
      winner: userId,
      status: 'ended'
    }

    if (filter === 'completed') {
      matchConditions.paymentStatus = 'completed'
      matchConditions.transferStatus = 'completed'
    } else if (filter === 'pending') {
      matchConditions.$or = [
        { paymentStatus: 'pending' },
        { transferStatus: 'pending' }
      ]
    } else if (filter === 'issues') {
      matchConditions.$or = [
        { paymentStatus: 'failed' },
        { transferStatus: 'failed' }
      ]
    }

    // Get won projects with details
    const pipeline = [
      { $match: matchConditions },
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
          from: 'users',
          localField: 'creator',
          foreignField: '_id',
          as: 'creatorDetails'
        }
      },
      { $unwind: '$creatorDetails' },
      {
        $project: {
          _id: 1,
          auction: {
            _id: '$_id',
            title: '$title',
            description: '$description',
            app: {
              _id: '$appDetails._id',
              title: '$appDetails.title',
              logo: '$appDetails.media.logo',
              category: '$appDetails.category'
            },
            creator: {
              _id: '$creatorDetails._id',
              username: '$creatorDetails.username',
              displayName: '$creatorDetails.displayName',
              avatar: '$creatorDetails.avatar'
            },
            finalBid: '$currentBid',
            endTime: '$endTime'
          },
          paymentStatus: 1,
          transferStatus: 1,
          downloadUrl: '$metadata.downloadUrl',
          sourceCodeUrl: '$metadata.sourceCodeUrl',
          documentation: '$metadata.documentation',
          supportUntil: '$metadata.supportUntil',
          rating: '$metadata.rating',
          review: '$metadata.review',
          createdAt: 1
        }
      },
      { $sort: { endTime: -1 } },
      { $skip: skip },
      { $limit: limit }
    ]

    const projects = await Auction.aggregate(pipeline)

    // Get total count
    const totalProjects = await Auction.countDocuments(matchConditions)
    const totalPages = Math.ceil(totalProjects / limit)

    return NextResponse.json({
      success: true,
      projects,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalProjects,
        itemsPerPage: limit
      }
    })

  } catch (error) {
    console.error('Won projects error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch won projects' } },
      { status: 500 }
    )
  }
}