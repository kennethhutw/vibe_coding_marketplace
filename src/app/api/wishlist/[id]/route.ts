import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import WishlistItem from '@/models/WishlistItem'
import { NotFoundError } from '@/lib/errors'

interface RouteContext {
  params: { id: string }
}
// GET /api/wishlist - 獲取許願池列表
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await connectDB()

    await Promise.resolve();

   const { id } =await context.params;
  
     const item = await WishlistItem.findById(id).lean()
    
      if (!item) {
        throw new NotFoundError('item not found')
      }

    

    return NextResponse.json({
      success: true,
      item
    })
  } catch (error) {
    console.error('Wishlist fetch error:', error)
    return NextResponse.json(
      { success: false, error: { message: 'Failed to fetch wishlist items' } },
      { status: 500 }
    )
  }
}