import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import WishlistItem from '@/models/WishlistItem'
import { NotFoundError } from '@/lib/errors'
import { ProposalCreateSchema } from '@/lib/validations'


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


// POST /api/wishlist - 創建新的許願池項目
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { message: 'Authentication required' } },
        { status: 401 }
      )
    }

    await connectDB()

    const body = await request.json()

    // 驗證輸入數據
    const validationResult = ProposalCreateSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            message: 'Validation failed',
            details: validationResult.error.errors
          }
        },
        { status: 400 }
      )
    }

    const data = validationResult.data

     const { id } =await context.params;

    const wishlistItem = await WishlistItem.findById(id).lean()

    // 創建許願池項目

    await wishlistItem.save()

    // 填充關聯數據
    await wishlistItem.populate('requester', 'username displayName avatar')

    return NextResponse.json({
      success: true,
      item: wishlistItem
    }, { status: 201 })
  } catch (error) {
    console.error('Wishlist creation error:', error)
    return NextResponse.json(
      { success: false, error: { message: 'Failed to create wishlist item' } },
      { status: 500 }
    )
  }
}