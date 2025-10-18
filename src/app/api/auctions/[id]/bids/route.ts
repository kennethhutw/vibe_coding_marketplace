import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Auction from '@/models/Auction'
import { BidCreateSchema, validateSchema } from '@/lib/validations'
import { AppError, ErrorCodes } from '@/lib/errors'
import { withErrorHandler } from '@/lib/api-handler'

interface RouteParams {
  params: { id: string }
}

// GET /api/auctions/[id]/bids - Get auction bids
export const GET = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  await connectDB()
  
  const auction = await Auction.findById(params.id)
    .populate('bids.bidder', 'username displayName avatar')
    .select('bids')
    .lean()
  
  if (!auction) {
    throw new AppError('Auction not found', 404, ErrorCodes.NOT_FOUND)
  }
  
  // Sort bids by amount (highest first) and timestamp (latest first)
  const sortedBids = auction.bids.sort((a, b) => {
    if (a.amount !== b.amount) {
      return b.amount - a.amount
    }
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  })
  
  return NextResponse.json({
    success: true,
    data: { bids: sortedBids }
  })
})

// POST /api/auctions/[id]/bids - Place a bid
export const POST = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    throw new AppError('Authentication required', 401, ErrorCodes.AUTHENTICATION_ERROR)
  }
  
  await connectDB()
  
  const body = await request.json()
  const validatedData = validateSchema(BidCreateSchema, {
    ...body,
    auctionId: params.id
  })
  
  const auction = await Auction.findById(params.id)
  if (!auction) {
    throw new AppError('Auction not found', 404, ErrorCodes.NOT_FOUND)
  }
  
  // Validate auction status and timing
  const now = new Date()
  
  if (auction.status !== 'active') {
    throw new AppError('Auction is not active', 400, ErrorCodes.AUCTION_ERROR)
  }
  
  if (now < auction.startTime) {
    throw new AppError('Auction has not started yet', 400, ErrorCodes.AUCTION_ERROR)
  }
  
  if (now >= auction.endTime) {
    throw new AppError('Auction has ended', 400, ErrorCodes.AUCTION_ERROR)
  }
  
  // Cannot bid on own auction
  if (auction.creator.toString() === session.user.id) {
    throw new AppError('Cannot bid on your own auction', 400, ErrorCodes.AUCTION_ERROR)
  }
  
  // Validate bid amount
  const minimumBid = Math.max(auction.currentBid + 1, auction.startingPrice)
  
  if (validatedData.amount < minimumBid) {
    throw new AppError(
      `Bid must be at least $${minimumBid}`,
      400,
      ErrorCodes.AUCTION_ERROR
    )
  }
  
  // Check if user already has the highest bid
  const highestBid = auction.bids.length > 0 
    ? auction.bids.reduce((max, bid) => bid.amount > max.amount ? bid : max)
    : null
  
  if (highestBid && highestBid.bidder.toString() === session.user.id) {
    throw new AppError('You already have the highest bid', 400, ErrorCodes.AUCTION_ERROR)
  }
  
  // Get previous highest bidder for notifications
  const previousHighestBidder = auction.bids.length > 0 
    ? auction.bids.reduce((max, bid) => bid.amount > max.amount ? bid : max).bidder
    : null
  
  // Add the new bid
  const newBid = {
    bidder: session.user.id,
    amount: validatedData.amount,
    timestamp: new Date()
  }
  
  auction.bids.push(newBid)
  
  // Update current bid and bid count (handled by pre-save middleware)
  await auction.save()
  
  // Populate the new bid for response
  await auction.populate('bids.bidder', 'username displayName avatar')
  
  // Get the newly added bid
  const addedBid = auction.bids[auction.bids.length - 1]
  
  // Send notifications asynchronously (don't wait for completion)
  import('@/lib/auction-manager').then(({ AuctionManager }) => {
    AuctionManager.sendBidNotifications(
      params.id,
      {
        ...addedBid,
        bidder: {
          _id: session.user.id,
          displayName: session.user.name,
          username: session.user.email?.split('@')[0] || 'user'
        }
      },
      previousHighestBidder ? { _id: previousHighestBidder } : undefined
    ).catch(error => {
      console.error('Failed to send bid notifications:', error)
    })
  })
  
  return NextResponse.json({
    success: true,
    data: { 
      bid: addedBid,
      auction: {
        currentBid: auction.currentBid,
        bidCount: auction.bidCount
      }
    }
  }, { status: 201 })
})