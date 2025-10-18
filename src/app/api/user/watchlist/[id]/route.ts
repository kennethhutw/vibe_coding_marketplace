import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectDB from '@/lib/db'
import Watchlist from '@/models/Watchlist'
import { ObjectId } from 'mongodb'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    const { notifyOnAuction, notifyOnPriceChange } = await request.json()

    await connectDB()
    const userId = new ObjectId(session.user.id)
    const itemId = new ObjectId(params.id)

    const updateData: any = {}
    if (typeof notifyOnAuction === 'boolean') {
      updateData.notifyOnAuction = notifyOnAuction
    }
    if (typeof notifyOnPriceChange === 'boolean') {
      updateData.notifyOnPriceChange = notifyOnPriceChange
    }

    const updatedItem = await Watchlist.findOneAndUpdate(
      { _id: itemId, user: userId },
      updateData,
      { new: true }
    )

    if (!updatedItem) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Watchlist item not found' } },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      item: updatedItem
    })

  } catch (error) {
    console.error('Update watchlist item error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update watchlist item' } },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const itemId = new ObjectId(params.id)

    const deletedItem = await Watchlist.findOneAndDelete({
      _id: itemId,
      user: userId
    })

    if (!deletedItem) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Watchlist item not found' } },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Item removed from watchlist'
    })

  } catch (error) {
    console.error('Remove from watchlist error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to remove from watchlist' } },
      { status: 500 }
    )
  }
}