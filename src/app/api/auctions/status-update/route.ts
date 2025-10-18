import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { AuctionStatusUpdater } from '@/lib/auction-status-updater'
import { AuctionManager } from '@/lib/auction-manager'
import { AppError, ErrorCodes } from '@/lib/errors'
import { withErrorHandler } from '@/lib/api-handler'

// GET /api/auctions/status-update - Get auction status update statistics
export const GET = withErrorHandler(async (request: NextRequest) => {
  const session = await getServerSession(authOptions)
  
  // Only allow admins to view status update stats
  if (!session?.user || session.user.role !== 'admin') {
    throw new AppError('Admin access required', 403, ErrorCodes.AUTHORIZATION_ERROR)
  }
  
  const stats = await AuctionStatusUpdater.getStats()
  const auctionStats = await AuctionManager.getAuctionStats()
  
  return NextResponse.json({
    success: true,
    data: {
      statusUpdater: stats,
      auctions: auctionStats,
      lastUpdate: new Date()
    }
  })
})

// POST /api/auctions/status-update - Manually trigger auction status update
export const POST = withErrorHandler(async (request: NextRequest) => {
  const session = await getServerSession(authOptions)
  
  // Only allow admins to trigger manual updates
  if (!session?.user || session.user.role !== 'admin') {
    throw new AppError('Admin access required', 403, ErrorCodes.AUTHORIZATION_ERROR)
  }
  
  const body = await request.json()
  const { action } = body
  
  switch (action) {
    case 'force_update':
      await AuctionStatusUpdater.forceUpdate()
      break
      
    case 'update_statuses':
      await AuctionManager.updateAuctionStatuses()
      break
      
    case 'start_updater':
      AuctionStatusUpdater.start()
      break
      
    case 'stop_updater':
      AuctionStatusUpdater.stop()
      break
      
    default:
      throw new AppError('Invalid action', 400, ErrorCodes.VALIDATION_ERROR)
  }
  
  return NextResponse.json({
    success: true,
    data: {
      action,
      message: `Action '${action}' executed successfully`,
      timestamp: new Date()
    }
  })
})