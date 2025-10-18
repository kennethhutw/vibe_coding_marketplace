/**
 * Test utilities for CRUD operations
 * This file contains functions to test the implemented CRUD APIs
 */

import { App, User, Review } from '@/models'
import connectDB from './db'

// Test data creation utilities
export async function createTestUser(userData: Partial<any> = {}) {
  await connectDB()
  
  const defaultUser = {
    email: `test${Date.now()}@example.com`,
    username: `testuser${Date.now()}`,
    displayName: 'Test User',
    role: 'creator',
    profile: {
      bio: 'Test user bio',
      skills: ['JavaScript', 'React', 'Node.js']
    }
  }

  const user = new User({ ...defaultUser, ...userData })
  await user.save()
  return user
}

export async function createTestApp(creatorId: string, appData: Partial<any> = {}) {
  await connectDB()
  
  const defaultApp = {
    title: `Test App ${Date.now()}`,
    description: 'This is a test application for CRUD testing',
    longDescription: 'This is a longer description for the test application that provides more details about its functionality and features.',
    creator: creatorId,
    category: 'Web Development',
    tags: ['javascript', 'react', 'nodejs'],
    techStack: {
      frontend: ['React', 'TypeScript'],
      backend: ['Node.js', 'Express'],
      database: ['MongoDB']
    },
    media: {
      screenshots: ['https://example.com/screenshot1.jpg'],
      logo: 'https://example.com/logo.jpg'
    },
    pricing: {
      type: 'free',
      currency: 'USD'
    },
    features: ['Feature 1', 'Feature 2', 'Feature 3'],
    requirements: {
      system: ['Node.js 16+'],
      dependencies: ['npm', 'git']
    },
    status: 'published'
  }

  const app = new App({ ...defaultApp, ...appData })
  await app.save()
  return app
}

export async function createTestReview(appId: string, userId: string, reviewData: Partial<any> = {}) {
  await connectDB()
  
  const defaultReview = {
    app: appId,
    user: userId,
    rating: 4,
    title: 'Great app!',
    content: 'This is a test review for the application. It provides good functionality.',
    pros: ['Easy to use', 'Good performance'],
    cons: ['Could use more features']
  }

  const review = new Review({ ...defaultReview, ...reviewData })
  await review.save()
  return review
}

// Test CRUD operations
export async function testAppCRUD() {
  console.log('Testing App CRUD operations...')
  
  try {
    // Create test user
    const user = await createTestUser()
    console.log('✓ Created test user:', user.username)

    // Create test app
    const app = await createTestApp(user._id.toString())
    console.log('✓ Created test app:', app.title)

    // Read app
    const foundApp = await App.findById(app._id).populate('creator')
    console.log('✓ Read app:', foundApp?.title)

    // Update app
    const updatedApp = await App.findByIdAndUpdate(
      app._id,
      { $set: { description: 'Updated description' } },
      { new: true }
    )
    console.log('✓ Updated app description:', updatedApp?.description)

    // Test search functionality
    const searchResults = await App.find({
      $text: { $search: 'test' },
      status: 'published'
    })
    console.log('✓ Search found', searchResults.length, 'apps')

    // Test filtering
    const filteredApps = await App.find({
      category: 'Web Development',
      status: 'published'
    })
    console.log('✓ Filter found', filteredApps.length, 'web development apps')

    // Clean up
    await App.findByIdAndDelete(app._id)
    await User.findByIdAndDelete(user._id)
    console.log('✓ Cleaned up test data')

    return { success: true, message: 'App CRUD tests passed' }
  } catch (error) {
    console.error('✗ App CRUD test failed:', error)
    return { success: false, error: error.message }
  }
}

export async function testReviewCRUD() {
  console.log('Testing Review CRUD operations...')
  
  try {
    // Create test data
    const user = await createTestUser()
    const app = await createTestApp(user._id.toString())
    console.log('✓ Created test data')

    // Create review
    const review = await createTestReview(app._id.toString(), user._id.toString())
    console.log('✓ Created test review:', review.title)

    // Read review
    const foundReview = await Review.findById(review._id)
      .populate('user', 'username')
      .populate('app', 'title')
    console.log('✓ Read review:', foundReview?.title)

    // Update review
    const updatedReview = await Review.findByIdAndUpdate(
      review._id,
      { $set: { rating: 5, title: 'Updated review title' } },
      { new: true }
    )
    console.log('✓ Updated review rating:', updatedReview?.rating)

    // Test review aggregation
    const reviews = await Review.find({ app: app._id })
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    console.log('✓ Calculated average rating:', avgRating)

    // Update app rating
    await App.findByIdAndUpdate(app._id, {
      'stats.rating': avgRating,
      'stats.reviewCount': reviews.length
    })
    console.log('✓ Updated app rating stats')

    // Clean up
    await Review.findByIdAndDelete(review._id)
    await App.findByIdAndDelete(app._id)
    await User.findByIdAndDelete(user._id)
    console.log('✓ Cleaned up test data')

    return { success: true, message: 'Review CRUD tests passed' }
  } catch (error) {
    console.error('✗ Review CRUD test failed:', error)
    return { success: false, error: error.message }
  }
}

export async function testSearchAndFilter() {
  console.log('Testing Search and Filter functionality...')
  
  try {
    // Create test data
    const user = await createTestUser()
    
    const apps = await Promise.all([
      createTestApp(user._id.toString(), {
        title: 'React Dashboard',
        category: 'Web Development',
        tags: ['react', 'dashboard', 'admin'],
        'pricing.type': 'paid',
        'pricing.price': 29.99
      }),
      createTestApp(user._id.toString(), {
        title: 'Vue.js Blog',
        category: 'Content Management',
        tags: ['vue', 'blog', 'cms'],
        'pricing.type': 'free'
      }),
      createTestApp(user._id.toString(), {
        title: 'Angular E-commerce',
        category: 'E-commerce',
        tags: ['angular', 'ecommerce', 'shop'],
        'pricing.type': 'freemium'
      })
    ])
    console.log('✓ Created test apps')

    // Test text search
    const searchResults = await App.find({
      $text: { $search: 'dashboard' },
      status: 'published'
    })
    console.log('✓ Text search found', searchResults.length, 'results')

    // Test category filter
    const webDevApps = await App.find({
      category: 'Web Development',
      status: 'published'
    })
    console.log('✓ Category filter found', webDevApps.length, 'web dev apps')

    // Test tag filter
    const reactApps = await App.find({
      tags: { $in: ['react'] },
      status: 'published'
    })
    console.log('✓ Tag filter found', reactApps.length, 'React apps')

    // Test price filter
    const freeApps = await App.find({
      'pricing.type': 'free',
      status: 'published'
    })
    console.log('✓ Price filter found', freeApps.length, 'free apps')

    // Test sorting
    const sortedByNewest = await App.find({ status: 'published' })
      .sort({ createdAt: -1 })
      .limit(5)
    console.log('✓ Sorted by newest:', sortedByNewest.length, 'apps')

    // Test pagination
    const page1 = await App.find({ status: 'published' })
      .skip(0)
      .limit(2)
    const page2 = await App.find({ status: 'published' })
      .skip(2)
      .limit(2)
    console.log('✓ Pagination: Page 1 has', page1.length, 'apps, Page 2 has', page2.length, 'apps')

    // Clean up
    await Promise.all(apps.map(app => App.findByIdAndDelete(app._id)))
    await User.findByIdAndDelete(user._id)
    console.log('✓ Cleaned up test data')

    return { success: true, message: 'Search and filter tests passed' }
  } catch (error) {
    console.error('✗ Search and filter test failed:', error)
    return { success: false, error: error.message }
  }
}

// Run all tests
export async function runAllCRUDTests() {
  console.log('Running all CRUD tests...\n')
  
  const results = await Promise.all([
    testAppCRUD(),
    testReviewCRUD(),
    testSearchAndFilter()
  ])

  const allPassed = results.every(result => result.success)
  
  console.log('\n=== Test Results ===')
  results.forEach((result, index) => {
    const testNames = ['App CRUD', 'Review CRUD', 'Search & Filter']
    console.log(`${testNames[index]}: ${result.success ? '✓ PASSED' : '✗ FAILED'}`)
    if (!result.success) {
      console.log(`  Error: ${result.error}`)
    }
  })
  
  console.log(`\nOverall: ${allPassed ? '✓ ALL TESTS PASSED' : '✗ SOME TESTS FAILED'}`)
  
  return { allPassed, results }
}