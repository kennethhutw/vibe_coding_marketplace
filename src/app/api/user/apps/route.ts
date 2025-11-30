import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import User from '@/models/User'
import App from '@/models/App'
import { withErrorHandler } from '@/lib/api-handler'
import { AppError, ErrorCodes } from '@/lib/errors'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { ObjectId } from 'mongodb'


export const GET = withErrorHandler(async (request: NextRequest) => {
  await connectDB()

  const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    await connectDB()
    const userId = new ObjectId(session.user.id)

  // Build query
  const query: any = {
    creator: userId
  }


  const [apps, total] = await Promise.all([
    App.find(query)
      .populate('creator', 'username displayName avatar')
      .lean(),
    App.countDocuments(query)
  ])


  return NextResponse.json({
    success: true,
    data: {
      apps,
      pagination: {
   
        totalItems: total
      }
    }
  })
})