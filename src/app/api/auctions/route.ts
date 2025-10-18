import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Auction from '@/models/Auction'
import App from '@/models/App'
import { AuctionCreateSchema, PaginationSchema, validateSchema } from '@/lib/validations'
import { AppError, ErrorCodes } from '@/lib/errors'
import { withErrorHandler } from '@/lib/api-handler'

// GET /api/auctions - Get all auctions with filtering and pagination
export const GET = withErrorHandler(async (request: NextRequest) => {
  await connectDB()



  const { searchParams } = new URL(request.url)
  const { page, limit } = validateSchema(PaginationSchema, {
    page: searchParams.get('page') || '1',
    limit: searchParams.get('limit') || '10'
  })

  const status = searchParams.get('status')
  const category = searchParams.get('category')
  const sortBy = searchParams.get('sortBy') || 'endTime'
  const search = searchParams.get('search')

  // Build filter query
  const filter: any = {}

  if (status && ['pending', 'active', 'ended', 'cancelled'].includes(status)) {
    filter.status = status
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ]
  }

  // Build sort query
  const sortOptions: any = {}
  switch (sortBy) {
    case 'endTime':
      sortOptions.endTime = 1
      break
    case 'currentBid':
      sortOptions.currentBid = -1
      break
    case 'newest':
      sortOptions.createdAt = -1
      break
    case 'popular':
      sortOptions.bidCount = -1
      break
    default:
      sortOptions.endTime = 1
  }

  const skip = (page - 1) * limit

  const [auctions, total] = await Promise.all([
    Auction.find(filter)
      .populate('app', 'title category media.logo')
      .populate('creator', 'username displayName avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean(),
    Auction.countDocuments(filter)
  ])

  return NextResponse.json({
    success: true,
    data: {
      auctions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  })
})

// POST /api/auctions - Create new auction
export const POST = withErrorHandler(async (request: NextRequest) => {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    throw new AppError('Authentication required', 401, ErrorCodes.AUTHENTICATION_ERROR)
  }

  await connectDB()

  const body = await request.json()
  const validatedData = validateSchema(AuctionCreateSchema, body)

  // Verify the app exists and belongs to the user
  const app = await App.findById(validatedData.appId)
  if (!app) {
    throw new AppError('App not found', 404, ErrorCodes.NOT_FOUND)
  }

  if (app.creator.toString() !== session.user.id) {
    throw new AppError('You can only create auctions for your own apps', 403, ErrorCodes.AUTHORIZATION_ERROR)
  }

  if (!app.isAuctionable) {
    throw new AppError('This app is not available for auction', 400, ErrorCodes.VALIDATION_ERROR)
  }

  // Check if there's already an active auction for this app
  const existingAuction = await Auction.findOne({
    app: validatedData.appId,
    status: { $in: ['pending', 'active'] }
  })

  if (existingAuction) {
    throw new AppError('There is already an active auction for this app', 409, ErrorCodes.CONFLICT)
  }

  // Calculate start and end times
  const startTime = new Date()
  const endTime = new Date(startTime.getTime() + validatedData.duration * 24 * 60 * 60 * 1000)

  const auction = new Auction({
    app: validatedData.appId,
    creator: session.user.id,
    title: validatedData.title,
    description: validatedData.description,
    startingPrice: validatedData.startingPrice,
    reservePrice: validatedData.reservePrice,
    startTime,
    endTime,
    status: 'pending' // Will be activated by admin approval
  })

  await auction.save()

  // Populate the response
  await auction.populate('app', 'title category media.logo')
  await auction.populate('creator', 'username displayName avatar')

  return NextResponse.json({
    success: true,
    data: { auction }
  }, { status: 201 })
})