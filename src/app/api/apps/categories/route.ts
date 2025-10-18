import { NextRequest } from 'next/server'
import connectDB from '@/lib/db'
import { App } from '@/models'
import { withErrorHandler, createSuccessResponse } from '@/lib/api-handler'

// GET /api/apps/categories - Get all available categories with counts
export const GET = withErrorHandler(async (req: NextRequest) => {
  await connectDB()

  // Aggregate categories with counts
  const categories = await App.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { category: '$_id', count: 1, _id: 0 } }
  ])

  // Get popular tags
  const tags = await App.aggregate([
    { $match: { status: 'published' } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 50 },
    { $project: { tag: '$_id', count: 1, _id: 0 } }
  ])

  return createSuccessResponse({
    categories,
    tags
  })
})