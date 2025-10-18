import { App, Review, User } from '@/models'

/**
 * Data cleaning and utility functions for the application
 */

// Clean and sanitize app data
export function sanitizeAppData(data: any) {
  const sanitized = { ...data }

  // Trim and clean string fields
  if (sanitized.title) {
    sanitized.title = sanitized.title.trim()
  }
  
  if (sanitized.description) {
    sanitized.description = sanitized.description.trim()
  }
  
  if (sanitized.longDescription) {
    sanitized.longDescription = sanitized.longDescription.trim()
  }

  // Clean tags - remove empty, trim, lowercase
  if (sanitized.tags && Array.isArray(sanitized.tags)) {
    sanitized.tags = sanitized.tags
      .filter(tag => tag && typeof tag === 'string')
      .map(tag => tag.trim().toLowerCase())
      .filter(tag => tag.length > 0)
  }

  // Clean features array
  if (sanitized.features && Array.isArray(sanitized.features)) {
    sanitized.features = sanitized.features
      .filter(feature => feature && typeof feature === 'string')
      .map(feature => feature.trim())
      .filter(feature => feature.length > 0)
  }

  // Clean tech stack arrays
  if (sanitized.techStack) {
    Object.keys(sanitized.techStack).forEach(key => {
      if (Array.isArray(sanitized.techStack[key])) {
        sanitized.techStack[key] = sanitized.techStack[key]
          .filter(item => item && typeof item === 'string')
          .map(item => item.trim())
          .filter(item => item.length > 0)
      }
    })
  }

  return sanitized
}

// Clean and sanitize review data
export function sanitizeReviewData(data: any) {
  const sanitized = { ...data }

  // Trim string fields
  if (sanitized.title) {
    sanitized.title = sanitized.title.trim()
  }
  
  if (sanitized.content) {
    sanitized.content = sanitized.content.trim()
  }

  // Clean pros and cons arrays
  if (sanitized.pros && Array.isArray(sanitized.pros)) {
    sanitized.pros = sanitized.pros
      .filter(pro => pro && typeof pro === 'string')
      .map(pro => pro.trim())
      .filter(pro => pro.length > 0)
  }

  if (sanitized.cons && Array.isArray(sanitized.cons)) {
    sanitized.cons = sanitized.cons
      .filter(con => con && typeof con === 'string')
      .map(con => con.trim())
      .filter(con => con.length > 0)
  }

  return sanitized
}

// Clean and sanitize user profile data
export function sanitizeUserData(data: any) {
  const sanitized = { ...data }

  // Trim string fields
  if (sanitized.displayName) {
    sanitized.displayName = sanitized.displayName.trim()
  }
  
  if (sanitized.bio) {
    sanitized.bio = sanitized.bio.trim()
  }
  
  if (sanitized.location) {
    sanitized.location = sanitized.location.trim()
  }

  // Clean skills array
  if (sanitized.skills && Array.isArray(sanitized.skills)) {
    sanitized.skills = sanitized.skills
      .filter(skill => skill && typeof skill === 'string')
      .map(skill => skill.trim())
      .filter(skill => skill.length > 0)
  }

  // Clean social links
  if (sanitized.socialLinks) {
    Object.keys(sanitized.socialLinks).forEach(key => {
      if (sanitized.socialLinks[key]) {
        sanitized.socialLinks[key] = sanitized.socialLinks[key].trim()
      }
    })
  }

  return sanitized
}

// Calculate app ranking score
export function calculateAppRankingScore(app: any): number {
  const weights = {
    downloads: 0.3,
    rating: 0.25,
    views: 0.2,
    reviewCount: 0.15,
    recency: 0.1
  }

  // Normalize values (assuming max values for scaling)
  const maxDownloads = 10000
  const maxViews = 50000
  const maxReviews = 1000

  const normalizedDownloads = Math.min(app.stats.downloads / maxDownloads, 1)
  const normalizedRating = app.stats.rating / 5
  const normalizedViews = Math.min(app.stats.views / maxViews, 1)
  const normalizedReviews = Math.min(app.stats.reviewCount / maxReviews, 1)
  
  // Recency score (newer apps get higher score)
  const daysSinceCreation = (Date.now() - new Date(app.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  const normalizedRecency = Math.max(0, 1 - (daysSinceCreation / 365)) // Decay over a year

  const score = 
    normalizedDownloads * weights.downloads +
    normalizedRating * weights.rating +
    normalizedViews * weights.views +
    normalizedReviews * weights.reviewCount +
    normalizedRecency * weights.recency

  return Math.round(score * 100) / 100 // Round to 2 decimal places
}

// Update user statistics
export async function updateUserStats(userId: string) {
  try {
    // Get user's apps
    const userApps = await App.find({ creator: userId, status: 'published' })
    
    // Calculate totals
    const appsCreated = userApps.length
    const totalDownloads = userApps.reduce((sum, app) => sum + app.stats.downloads, 0)
    const totalEarnings = 0 // TODO: Calculate from actual transactions
    
    // Calculate average rating
    const appsWithRatings = userApps.filter(app => app.stats.reviewCount > 0)
    const averageRating = appsWithRatings.length > 0
      ? appsWithRatings.reduce((sum, app) => sum + app.stats.rating, 0) / appsWithRatings.length
      : 0
    
    const totalReviewCount = userApps.reduce((sum, app) => sum + app.stats.reviewCount, 0)

    // Update user stats
    await User.findByIdAndUpdate(userId, {
      'stats.appsCreated': appsCreated,
      'stats.totalDownloads': totalDownloads,
      'stats.totalEarnings': totalEarnings,
      'stats.rating': Math.round(averageRating * 100) / 100,
      'stats.reviewCount': totalReviewCount
    })

    return {
      appsCreated,
      totalDownloads,
      totalEarnings,
      rating: averageRating,
      reviewCount: totalReviewCount
    }
  } catch (error) {
    console.error('Error updating user stats:', error)
    throw error
  }
}

// Batch update app rankings
export async function updateAppRankings() {
  try {
    const apps = await App.find({ status: 'published' }).lean()
    
    const updates = apps.map(app => ({
      updateOne: {
        filter: { _id: app._id },
        update: { 
          $set: { 
            'stats.rankingScore': calculateAppRankingScore(app)
          }
        }
      }
    }))

    if (updates.length > 0) {
      await App.bulkWrite(updates)
    }

    return updates.length
  } catch (error) {
    console.error('Error updating app rankings:', error)
    throw error
  }
}

// Clean up old data (soft deletes, etc.)
export async function cleanupOldData() {
  try {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // Archive old suspended apps
    const archivedApps = await App.updateMany(
      { 
        status: 'suspended',
        updatedAt: { $lt: thirtyDaysAgo }
      },
      { 
        $set: { status: 'archived' }
      }
    )

    // Hide old reported reviews
    const hiddenReviews = await Review.updateMany(
      {
        reported: true,
        status: 'pending',
        createdAt: { $lt: thirtyDaysAgo }
      },
      {
        $set: { status: 'hidden' }
      }
    )

    return {
      archivedApps: archivedApps.modifiedCount,
      hiddenReviews: hiddenReviews.modifiedCount
    }
  } catch (error) {
    console.error('Error cleaning up old data:', error)
    throw error
  }
}

// Validate file uploads (for future use)
export function validateFileUpload(file: any, type: 'image' | 'video') {
  const maxSizes = {
    image: 5 * 1024 * 1024, // 5MB
    video: 100 * 1024 * 1024 // 100MB
  }

  const allowedTypes = {
    image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    video: ['video/mp4', 'video/webm', 'video/ogg']
  }

  if (!file) {
    throw new Error('No file provided')
  }

  if (file.size > maxSizes[type]) {
    throw new Error(`File size exceeds ${maxSizes[type] / (1024 * 1024)}MB limit`)
  }

  if (!allowedTypes[type].includes(file.type)) {
    throw new Error(`Invalid file type. Allowed types: ${allowedTypes[type].join(', ')}`)
  }

  return true
}