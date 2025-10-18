import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { AuctionManager } from '@/lib/auction-manager'
import { withErrorHandler } from '@/lib/api-handler'

// GET /api/auctions/analytics - Get auction analytics
export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') || 'overview'
  
  switch (type) {
    case 'overview':
      const stats = await AuctionManager.getAuctionStats()
      return NextResponse.json({
        success: true,
        data: { stats }
      })
      
    case 'trending':
      const limit = parseInt(searchParams.get('limit') || '10')
      const trending = await AuctionManager.getTrendingAuctions(limit)
      return NextResponse.json({
        success: true,
        data: { auctions: trending }
      })
      
    case 'ending-soon':
      const endingLimit = parseInt(searchParams.get('limit') || '10')
      const endingSoon = await AuctionManager.getEndingSoonAuctions(endingLimit)
      return NextResponse.json({
        success: true,
        data: { auctions: endingSoon }
      })
      
    case 'user-activity':
      const session = await getServerSession(authOptions)
      if (!session?.user) {
        return NextResponse.json(
          { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
          { status: 401 }
        )
      }
      
      const activity = await AuctionManager.getUserAuctionActivity(session.user.id)
      return NextResponse.json({
        success: true,
        data: { activity }
      })
      
    default:
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_TYPE', message: 'Invalid analytics type' } },
        { status: 400 }
      )
  }
})