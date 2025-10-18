import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App } from '@/models'
import { withErrorHandler, createSuccessResponse } from '@/lib/api-handler'

// GET /api/apps/suggestions - Get search suggestions
export const GET = withErrorHandler(async (req: NextRequest) => {
  await connectDB()

  const { searchParams } = new URL(req.url)
  const query = searchParams.get('q')

  if (!query || query.length < 2) {
    return createSuccessResponse({ suggestions: [] })
  }

  const searchRegex = new RegExp(query, 'i')
  
  try {
    // Get app suggestions
    const appSuggestions = await App.find({
      status: 'published',
      $or: [
        { title: searchRegex },
        { description: searchRegex }
      ]
    })
    .select('title')
    .limit(5)
    .lean()

    // Get category suggestions
    const categorySuggestions = await App.aggregate([
      { 
        $match: { 
          status: 'published',
          category: searchRegex
        }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $limit: 3 },
      {
        $project: {
          category: '$_id',
          count: 1,
          _id: 0
        }
      }
    ])

    // Get tag suggestions
    const tagSuggestions = await App.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$tags' },
      { 
        $match: { 
          tags: searchRegex
        }
      },
      {
        $group: {
          _id: '$tags',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 3 },
      {
        $project: {
          tag: '$_id',
          count: 1,
          _id: 0
        }
      }
    ])

    // Get creator suggestions
    const creatorSuggestions = await App.aggregate([
      { $match: { status: 'published' } },
      {
        $lookup: {
          from: 'users',
          localField: 'creator',
          foreignField: '_id',
          as: 'creatorInfo'
        }
      },
      { $unwind: '$creatorInfo' },
      {
        $match: {
          $or: [
            { 'creatorInfo.displayName': searchRegex },
            { 'creatorInfo.username': searchRegex }
          ]
        }
      },
      {
        $group: {
          _id: '$creatorInfo._id',
          displayName: { $first: '$creatorInfo.displayName' },
          username: { $first: '$creatorInfo.username' },
          appCount: { $sum: 1 }
        }
      },
      { $sort: { appCount: -1 } },
      { $limit: 2 }
    ])

    // Format suggestions
    const suggestions = [
      ...appSuggestions.map(app => ({
        type: 'app' as const,
        value: app.title,
        label: app.title
      })),
      ...categorySuggestions.map(cat => ({
        type: 'category' as const,
        value: cat.category,
        label: cat.category,
        count: cat.count
      })),
      ...tagSuggestions.map(tag => ({
        type: 'tag' as const,
        value: tag.tag,
        label: tag.tag,
        count: tag.count
      })),
      ...creatorSuggestions.map(creator => ({
        type: 'creator' as const,
        value: creator.displayName,
        label: `${creator.displayName} (@${creator.username})`,
        count: creator.appCount
      }))
    ]

    return createSuccessResponse({ suggestions })
  } catch (error) {
    console.error('Error fetching suggestions:', error)
    return createSuccessResponse({ suggestions: [] })
  }
})