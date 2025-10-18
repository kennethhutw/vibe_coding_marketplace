import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import App from '@/models/App'
import { ApiResponse } from '@/types'

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const exclude = searchParams.get('exclude')
    const category = searchParams.get('category')
    const tags = searchParams.get('tags')?.split(',').filter(Boolean) || []
    const limit = parseInt(searchParams.get('limit') || '6')

    // Build query
    const query: any = {
      status: 'published'
    }

    // Exclude current app
    if (exclude) {
      query._id = { $ne: exclude }
    }

    // Build aggregation pipeline for smart recommendations
    const pipeline: any[] = [
      { $match: query }
    ]

    // Add scoring based on similarity
    const scoringStages = []

    // Score by category match
    if (category) {
      scoringStages.push({
        $addFields: {
          categoryScore: {
            $cond: [
              { $eq: ['$category', category] },
              10, // High score for same category
              0
            ]
          }
        }
      })
    }

    // Score by tag overlap
    if (tags.length > 0) {
      scoringStages.push({
        $addFields: {
          tagScore: {
            $size: {
              $setIntersection: ['$tags', tags]
            }
          }
        }
      })
    }

    // Add popularity score (based on downloads and rating)
    scoringStages.push({
      $addFields: {
        popularityScore: {
          $add: [
            { $multiply: [{ $log10: { $add: ['$stats.downloads', 1] } }, 2] },
            { $multiply: ['$stats.rating', 1] }
          ]
        }
      }
    })

    // Calculate total score
    const scoreFields = ['categoryScore', 'tagScore', 'popularityScore']
    scoringStages.push({
      $addFields: {
        totalScore: {
          $add: scoreFields.map(field => `$${field}`)
        }
      }
    })

    // Add scoring stages to pipeline
    pipeline.push(...scoringStages)

    // Sort by total score and limit
    pipeline.push(
      { $sort: { totalScore: -1, 'stats.rating': -1, 'stats.downloads': -1 } },
      { $limit: limit }
    )

    // Populate creator info
    pipeline.push({
      $lookup: {
        from: 'users',
        localField: 'creator',
        foreignField: '_id',
        as: 'creator',
        pipeline: [
          {
            $project: {
              username: 1,
              displayName: 1,
              avatar: 1
            }
          }
        ]
      }
    })

    pipeline.push({
      $unwind: '$creator'
    })

    // Remove scoring fields from output
    pipeline.push({
      $project: {
        categoryScore: 0,
        tagScore: 0,
        popularityScore: 0,
        totalScore: 0
      }
    })

    const recommendations = await App.aggregate(pipeline)

    // If we don't have enough recommendations, fall back to popular apps in category
    if (recommendations.length < limit && category) {
      const fallbackQuery = {
        status: 'published',
        category: category,
        _id: { 
          $nin: [
            ...(exclude ? [exclude] : []),
            ...recommendations.map(app => app._id)
          ]
        }
      }

      const fallbackApps = await App.find(fallbackQuery)
        .populate('creator', 'username displayName avatar')
        .sort({ 'stats.rating': -1, 'stats.downloads': -1 })
        .limit(limit - recommendations.length)
        .lean()

      recommendations.push(...fallbackApps)
    }

    // If still not enough, get popular apps from any category
    if (recommendations.length < limit) {
      const generalQuery = {
        status: 'published',
        _id: { 
          $nin: [
            ...(exclude ? [exclude] : []),
            ...recommendations.map(app => app._id)
          ]
        }
      }

      const generalApps = await App.find(generalQuery)
        .populate('creator', 'username displayName avatar')
        .sort({ 'stats.rating': -1, 'stats.downloads': -1 })
        .limit(limit - recommendations.length)
        .lean()

      recommendations.push(...generalApps)
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: recommendations.slice(0, limit)
    })

  } catch (error) {
    console.error('Error fetching recommendations:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '獲取推薦失敗'
      }
    }, { status: 500 })
  }
}