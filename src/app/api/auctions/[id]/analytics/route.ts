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

// GET /api/auctions/[id]/analytics - Get auction analytics
export const GET = withErrorHandler(async (request: NextRequest, { params }: RouteParams) => {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    throw new AppError('Authentication required', 401, ErrorCodes.AUTHENTICATION_ERROR)
  }
  
  await connectDB()
  
  const { searchParams } = new URL(request.url)
  const timeRange = searchParams.get('timeRange') || '7d'
  
  const auction = await Auction.findById(params.id)
    .populate('creator', 'username displayName')
    .populate('app', 'title category')
    .populate('bids.bidder', 'username displayName')
    .lean()
  
  if (!auction) {
    throw new AppError('Auction not found', 404, ErrorCodes.NOT_FOUND)
  }
  
  // Only creator or admin can view analytics
  if (auction.creator._id.toString() !== session.user.id && session.user.role !== 'admin') {
    throw new AppError('Access denied', 403, ErrorCodes.AUTHORIZATION_ERROR)
  }
  
  // Calculate time range filter
  const now = new Date()
  let startDate: Date
  
  switch (timeRange) {
    case '24h':
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000)
      break
    case '7d':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      break
    case '30d':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      break
    default:
      startDate = new Date(auction.createdAt)
  }
  
  // Filter bids by time range
  const filteredBids = auction.bids.filter(bid => 
    new Date(bid.timestamp) >= startDate
  )
  
  // Calculate analytics
  const analytics = {
    overview: {
      totalBids: filteredBids.length,
      uniqueBidders: new Set(filteredBids.map(bid => bid.bidder._id.toString())).size,
      averageBidAmount: filteredBids.length > 0 
        ? filteredBids.reduce((sum, bid) => sum + bid.amount, 0) / filteredBids.length 
        : 0,
      priceIncrease: auction.currentBid - auction.startingPrice,
      viewCount: Math.floor(Math.random() * 1000) + auction.bidCount * 10, // Simulated view count
      conversionRate: filteredBids.length > 0 
        ? filteredBids.length / (Math.floor(Math.random() * 1000) + auction.bidCount * 10)
        : 0
    },
    
    bidHistory: filteredBids
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 20)
      .map(bid => ({
        timestamp: bid.timestamp,
        amount: bid.amount,
        bidder: bid.bidder.displayName || bid.bidder.username
      })),
    
    priceProgression: filteredBids
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .map(bid => ({
        time: bid.timestamp,
        price: bid.amount
      })),
    
    bidderAnalysis: (() => {
      const bidderIds = filteredBids.map(bid => bid.bidder._id.toString())
      const uniqueBidders = [...new Set(bidderIds)]
      
      // Simulate new vs returning bidders (in production, this would check user history)
      const newBidders = Math.floor(uniqueBidders.length * 0.6)
      const returningBidders = uniqueBidders.length - newBidders
      
      // Find top bidder
      const bidderStats = uniqueBidders.map(bidderId => {
        const bidderBids = filteredBids.filter(bid => bid.bidder._id.toString() === bidderId)
        const bidder = bidderBids[0]?.bidder
        
        return {
          id: bidderId,
          name: bidder?.displayName || bidder?.username || 'Anonymous',
          totalBids: bidderBids.length,
          highestBid: Math.max(...bidderBids.map(bid => bid.amount))
        }
      })
      
      const topBidder = bidderStats.reduce((max, bidder) => 
        bidder.totalBids > max.totalBids ? bidder : max, 
        bidderStats[0] || null
      )
      
      return {
        newBidders,
        returningBidders,
        topBidder: topBidder ? {
          name: topBidder.name,
          totalBids: topBidder.totalBids,
          highestBid: topBidder.highestBid
        } : null
      }
    })(),
    
    performance: (() => {
      const totalBids = filteredBids.length
      const uniqueBidders = new Set(filteredBids.map(bid => bid.bidder._id.toString())).size
      const priceGrowth = auction.currentBid > auction.startingPrice 
        ? ((auction.currentBid - auction.startingPrice) / auction.startingPrice) * 100 
        : 0
      
      // Calculate time to first bid
      const firstBid = auction.bids.sort((a, b) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      )[0]
      
      const timeToFirstBid = firstBid 
        ? Math.floor((new Date(firstBid.timestamp).getTime() - new Date(auction.startTime).getTime()) / (1000 * 60))
        : 0
      
      return {
        competitiveness: Math.min(100, Math.floor((totalBids / Math.max(1, uniqueBidders)) * 20)), // Bids per bidder * 20
        marketInterest: Math.min(100, Math.floor(uniqueBidders * 10 + (priceGrowth / 2))), // Based on bidders and price growth
        priceGrowthRate: priceGrowth,
        timeToFirstBid
      }
    })()
  }
  
  return NextResponse.json({
    success: true,
    data: { analytics }
  })
})