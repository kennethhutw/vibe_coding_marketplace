import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Auction from '@/models/Auction'
import { AppError, ErrorCodes } from '@/lib/errors'
import { withErrorHandler } from '@/lib/api-handler'

interface RouteParams {
  params: { id: string }
}

// GET /api/auctions/[id] - Get auction by ID
export const GET = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  await connectDB()
  
  const auction = await Auction.findById(params.id)
    .populate('app', 'title description category media techStack features requirements')
    .populate('creator', 'username displayName avatar profile.bio')
    .populate('bids.bidder', 'username displayName avatar')
    .lean()
  
  if (!auction) {
    throw new AppError('Auction not found', 404, ErrorCodes.NOT_FOUND)
  }
  
  return NextResponse.json({
    success: true,
    data: { auction }
  })
})

// PUT /api/auctions/[id] - Update auction (creator only)
export const PUT = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    throw new AppError('Authentication required', 401, ErrorCodes.AUTHENTICATION_ERROR)
  }
  
  await connectDB()
  
  const auction = await Auction.findById(params.id)
  if (!auction) {
    throw new AppError('Auction not found', 404, ErrorCodes.NOT_FOUND)
  }
  
  // Only creator can update their auction
  if (auction.creator.toString() !== session.user.id) {
    throw new AppError('You can only update your own auctions', 403, ErrorCodes.AUTHORIZATION_ERROR)
  }
  
  // Can only update pending auctions
  if (auction.status !== 'pending') {
    throw new AppError('Can only update pending auctions', 400, ErrorCodes.VALIDATION_ERROR)
  }
  
  const body = await request.json()
  const allowedUpdates = ['title', 'description', 'startingPrice', 'reservePrice']
  
  // Update only allowed fields
  allowedUpdates.forEach(field => {
    if (body[field] !== undefined) {
      auction[field] = body[field]
    }
  })
  
  await auction.save()
  
  return NextResponse.json({
    success: true,
    data: { auction }
  })
})

// DELETE /api/auctions/[id] - Cancel auction (creator only)
export const DELETE = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    throw new AppError('Authentication required', 401, ErrorCodes.AUTHENTICATION_ERROR)
  }
  
  await connectDB()
  
  const auction = await Auction.findById(params.id)
  if (!auction) {
    throw new AppError('Auction not found', 404, ErrorCodes.NOT_FOUND)
  }
  
  // Only creator can cancel their auction
  if (auction.creator.toString() !== session.user.id) {
    throw new AppError('You can only cancel your own auctions', 403, ErrorCodes.AUTHORIZATION_ERROR)
  }
  
  // Can only cancel pending or active auctions with no bids
  if (auction.status === 'ended' || auction.status === 'cancelled') {
    throw new AppError('Cannot cancel ended or already cancelled auctions', 400, ErrorCodes.VALIDATION_ERROR)
  }
  
  if (auction.bids.length > 0) {
    throw new AppError('Cannot cancel auctions with existing bids', 400, ErrorCodes.VALIDATION_ERROR)
  }
  
  auction.status = 'cancelled'
  await auction.save()
  
  return NextResponse.json({
    success: true,
    data: { message: 'Auction cancelled successfully' }
  })
})