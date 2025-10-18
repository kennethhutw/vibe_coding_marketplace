import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import WishlistItem from '@/models/WishlistItem'
import User from '@/models/User'
import { WishlistItemSchema } from '@/lib/validations'
import { z } from 'zod'

// GET /api/wishlist - 獲取許願池列表
export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const category = searchParams.get('category')
    const sortBy = searchParams.get('sortBy') || 'newest'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    // 構建查詢條件
    const query: any = {}
    if (status && status !== 'all') {
      query.status = status
    }
    if (category && category !== 'all') {
      query.category = category
    }

    // 構建排序條件
    let sortOptions: any = {}
    switch (sortBy) {
      case 'votes':
        sortOptions = { votes: -1 }
        break
      case 'proposals':
        sortOptions = { proposals: -1 }
        break
      case 'budget':
        sortOptions = { 'budget.max': -1 }
        break
      case 'newest':
      default:
        sortOptions = { createdAt: -1 }
        break
    }

    const skip = (page - 1) * limit

    const [items, total] = await Promise.all([
      WishlistItem.find(query)
        .populate('requester', 'username displayName avatar')
        .populate('proposals.creator', 'username displayName avatar')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      WishlistItem.countDocuments(query)
    ])

    return NextResponse.json({
      success: true,
      items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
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
export async function POST(request: NextRequest) {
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
    const validationResult = WishlistItemSchema.safeParse(body)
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

    // 創建許願池項目
    const wishlistItem = new WishlistItem({
      ...data,
      requester: session.user.id,
      status: 'open',
      proposals: [],
      votes: []
    })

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