import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Review from '@/models/Review'
import App from '@/models/App'
import { ApiResponse } from '@/types'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const appId = searchParams.get('appId')
    const userId = searchParams.get('userId')
    const limit = parseInt(searchParams.get('limit') || '10')
    const page = parseInt(searchParams.get('page') || '1')
    const sortBy = searchParams.get('sortBy') || 'newest'
    const rating = searchParams.get('rating')

    // Build query
    const query: any = {
      status: 'published'
    }

    if (appId) {
      query.app = appId
    }

    if (userId) {
      query.user = userId
    }

    if (rating) {
      query.rating = parseInt(rating)
    }

    // Build sort options
    let sortOptions: any = {}
    switch (sortBy) {
      case 'newest':
        sortOptions = { createdAt: -1 }
        break
      case 'oldest':
        sortOptions = { createdAt: 1 }
        break
      case 'rating_high':
        sortOptions = { rating: -1, createdAt: -1 }
        break
      case 'rating_low':
        sortOptions = { rating: 1, createdAt: -1 }
        break
      case 'helpful':
        sortOptions = { helpful: -1, createdAt: -1 }
        break
      default:
        sortOptions = { createdAt: -1 }
    }

    // Calculate skip for pagination
    const skip = (page - 1) * limit

    // Get reviews with pagination
    const reviews = await Review.find(query)
      .populate('user', 'username displayName avatar')
      .populate('app', 'title')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean()

    // Get total count for pagination
    const totalCount = await Review.countDocuments(query)
    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          hasMore: page < totalPages
        }
      }
    })

  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '獲取評價失敗'
      }
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: '請先登入'
        }
      }, { status: 401 })
    }

    const body = await request.json()
    const { appId, rating, title, content, pros, cons } = body

    // Validate required fields
    if (!appId || !rating || !title || !content) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '請填寫所有必填欄位'
        }
      }, { status: 400 })
    }

    // Validate rating range
    if (rating < 1 || rating > 5) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '評分必須在 1-5 之間'
        }
      }, { status: 400 })
    }

    // Check if app exists
    const app = await App.findById(appId)
    if (!app) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '應用程式不存在'
        }
      }, { status: 404 })
    }

    // Check if user already reviewed this app
    const existingReview = await Review.findOne({
      app: appId,
      user: session.user.id
    })

    if (existingReview) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: {
          code: 'CONFLICT',
          message: '您已經評價過此應用程式'
        }
      }, { status: 409 })
    }

    // Create review
    const review = new Review({
      app: appId,
      user: session.user.id,
      rating,
      title: title.trim(),
      content: content.trim(),
      pros: pros?.filter((p: string) => p.trim()) || [],
      cons: cons?.filter((c: string) => c.trim()) || []
    })

    await review.save()

    // Update app rating statistics
    const reviews = await Review.find({ app: appId, status: 'published' })
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0)
    const avgRating = totalRating / reviews.length
    
    await App.findByIdAndUpdate(appId, {
      'stats.rating': Math.round(avgRating * 10) / 10, // Round to 1 decimal
      'stats.reviewCount': reviews.length
    })

    // Populate the review before returning
    const populatedReview = await Review.findById(review._id)
      .populate('user', 'username displayName avatar')
      .populate('app', 'title')
      .lean()

    return NextResponse.json<ApiResponse>({
      success: true,
      data: populatedReview
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating review:', error)
    
    // Handle duplicate key error (should not happen due to pre-check, but just in case)
    if ((error as any).code === 11000) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: {
          code: 'CONFLICT',
          message: '您已經評價過此應用程式'
        }
      }, { status: 409 })
    }

    return NextResponse.json<ApiResponse>({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '提交評價失敗'
      }
    }, { status: 500 })
  }
}