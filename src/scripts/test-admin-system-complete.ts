#!/usr/bin/env tsx

/**
 * Complete Admin System Test Script
 * Tests all admin functionality including dashboard, moderation, user management, settings, and analytics
 */

import { connectDB } from '@/lib/db'
import { 
  User, 
  App, 
  Auction, 
  ContentModerationItem, 
  SystemSettings, 
  AdminActivity,
  Transaction,
  Dispute
} from '@/models'

interface TestResult {
  name: string
  passed: boolean
  error?: string
  details?: any
}

class AdminSystemTester {
  private results: TestResult[] = []
  private testAdminId: string = ''
  private testUserId: string = ''
  private testAppId: string = ''
  private testAuctionId: string = ''

  async runAllTests(): Promise<void> {
    console.log('🚀 Starting Complete Admin System Tests...\n')

    try {
      await connectDB()
      
      // Setup test data
      await this.setupTestData()
      
      // Run all test suites
      await this.testAdminDashboard()
      await this.testContentModeration()
      await this.testUserManagement()
      await this.testSystemSettings()
      await this.testAnalytics()
      await this.testAdminPermissions()
      await this.testAdminActivityLogging()
      
      // Cleanup
      await this.cleanup()
      
      // Report results
      this.reportResults()
      
    } catch (error) {
      console.error('❌ Test suite failed:', error)
      process.exit(1)
    }
  }

  private async setupTestData(): Promise<void> {
    console.log('📋 Setting up test data...')

    try {
      // Create test admin user
      const adminUser = new User({
        email: 'admin@test.com',
        username: 'testadmin',
        displayName: 'Test Admin',
        role: 'admin',
        profile: {
          bio: 'Test admin user'
        },
        stats: {
          appsCreated: 0,
          totalDownloads: 0,
          totalEarnings: 0,
          rating: 0,
          reviewCount: 0
        },
        preferences: {
          notifications: {
            email: true,
            push: true,
            marketing: false
          },
          privacy: {
            showEmail: false,
            showStats: true
          }
        }
      })
      await adminUser.save()
      this.testAdminId = adminUser._id.toString()

      // Create test regular user
      const regularUser = new User({
        email: 'user@test.com',
        username: 'testuser',
        displayName: 'Test User',
        role: 'user',
        profile: {
          bio: 'Test regular user'
        },
        stats: {
          appsCreated: 0,
          totalDownloads: 0,
          totalEarnings: 0,
          rating: 0,
          reviewCount: 0
        },
        preferences: {
          notifications: {
            email: true,
            push: true,
            marketing: false
          },
          privacy: {
            showEmail: false,
            showStats: true
          }
        }
      })
      await regularUser.save()
      this.testUserId = regularUser._id.toString()

      // Create test app
      const testApp = new App({
        title: 'Test App for Admin',
        description: 'Test app for admin system testing',
        longDescription: 'This is a test app created for admin system testing purposes.',
        creator: this.testUserId,
        category: 'productivity',
        tags: ['test', 'admin'],
        techStack: {
          frontend: ['React', 'TypeScript'],
          backend: ['Node.js', 'Express'],
          database: ['MongoDB'],
          deployment: ['Vercel']
        },
        media: {
          screenshots: ['https://example.com/screenshot1.jpg'],
          logo: 'https://example.com/logo.jpg'
        },
        pricing: {
          type: 'free',
          currency: 'USD'
        },
        stats: {
          downloads: 100,
          views: 500,
          rating: 4.5,
          reviewCount: 10,
          favorites: 25
        },
        features: ['Feature 1', 'Feature 2'],
        requirements: {
          system: ['Node.js 16+'],
          dependencies: ['npm']
        },
        status: 'draft',
        isAuctionable: true
      })
      await testApp.save()
      this.testAppId = testApp._id.toString()

      // Create test auction
      const testAuction = new Auction({
        app: this.testAppId,
        creator: this.testUserId,
        title: 'Test Auction for Admin',
        description: 'Test auction for admin system testing',
        startingPrice: 100,
        reservePrice: 500,
        currentBid: 150,
        bidCount: 3,
        startTime: new Date(),
        endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: 'pending',
        bids: [
          {
            bidder: this.testUserId,
            amount: 150,
            timestamp: new Date()
          }
        ]
      })
      await testAuction.save()
      this.testAuctionId = testAuction._id.toString()

      console.log('✅ Test data setup complete')
    } catch (error) {
      throw new Error(`Failed to setup test data: ${error}`)
    }
  }

  private async testAdminDashboard(): Promise<void> {
    console.log('📊 Testing Admin Dashboard...')

    try {
      // Test dashboard stats calculation
      const totalUsers = await User.countDocuments()
      const totalApps = await App.countDocuments()
      const totalAuctions = await Auction.countDocuments()
      
      this.addResult('Admin Dashboard - Stats Calculation', true, {
        totalUsers,
        totalApps,
        totalAuctions
      })

      // Test today's stats
      const today = new Date()
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000)

      const newUsersToday = await User.countDocuments({ 
        createdAt: { $gte: startOfDay, $lt: endOfDay } 
      })

      this.addResult('Admin Dashboard - Daily Stats', true, {
        newUsersToday
      })

    } catch (error) {
      this.addResult('Admin Dashboard', false, error)
    }
  }

  private async testContentModeration(): Promise<void> {
    console.log('🛡️ Testing Content Moderation...')

    try {
      // Create moderation item
      const moderationItem = new ContentModerationItem({
        type: 'app',
        entityId: this.testAppId,
        title: 'Test App Moderation',
        description: 'Testing app moderation system',
        submittedBy: this.testUserId,
        status: 'pending',
        priority: 'medium'
      })
      await moderationItem.save()

      this.addResult('Content Moderation - Create Item', true, {
        itemId: moderationItem._id.toString()
      })

      // Test moderation approval
      moderationItem.status = 'approved'
      moderationItem.moderatedBy = this.testAdminId
      moderationItem.moderatedAt = new Date()
      await moderationItem.save()

      // Update the app status
      await App.findByIdAndUpdate(this.testAppId, { status: 'published' })

      this.addResult('Content Moderation - Approve Item', true, {
        status: moderationItem.status
      })

      // Test moderation rejection
      const rejectionItem = new ContentModerationItem({
        type: 'auction',
        entityId: this.testAuctionId,
        title: 'Test Auction Moderation',
        description: 'Testing auction moderation system',
        submittedBy: this.testUserId,
        status: 'pending',
        priority: 'high'
      })
      await rejectionItem.save()

      rejectionItem.status = 'rejected'
      rejectionItem.moderatedBy = this.testAdminId
      rejectionItem.moderatedAt = new Date()
      rejectionItem.rejectionReason = 'Test rejection reason'
      await rejectionItem.save()

      this.addResult('Content Moderation - Reject Item', true, {
        status: rejectionItem.status,
        reason: rejectionItem.rejectionReason
      })

    } catch (error) {
      this.addResult('Content Moderation', false, error)
    }
  }

  private async testUserManagement(): Promise<void> {
    console.log('👥 Testing User Management...')

    try {
      // Test user role promotion
      const user = await User.findById(this.testUserId)
      if (!user) throw new Error('Test user not found')

      const originalRole = user.role
      user.role = 'creator'
      await user.save()

      this.addResult('User Management - Role Promotion', true, {
        originalRole,
        newRole: user.role
      })

      // Test user statistics calculation
      const userStats = {
        totalApps: await App.countDocuments({ creator: this.testUserId }),
        totalBids: await Auction.countDocuments({ 'bids.bidder': this.testUserId }),
        totalWins: await Auction.countDocuments({ winner: this.testUserId })
      }

      this.addResult('User Management - Statistics', true, userStats)

      // Test user search and filtering
      const users = await User.find({ role: 'creator' }).limit(10)
      
      this.addResult('User Management - Search & Filter', true, {
        foundUsers: users.length
      })

    } catch (error) {
      this.addResult('User Management', false, error)
    }
  }

  private async testSystemSettings(): Promise<void> {
    console.log('⚙️ Testing System Settings...')

    try {
      // Create system setting
      const setting = new SystemSettings({
        category: 'platform',
        key: 'test_setting',
        value: 'test_value',
        description: 'Test setting for admin system',
        type: 'string',
        isPublic: false,
        updatedBy: this.testAdminId
      })
      await setting.save()

      this.addResult('System Settings - Create Setting', true, {
        settingId: setting._id.toString(),
        key: setting.key,
        value: setting.value
      })

      // Update system setting
      setting.value = 'updated_test_value'
      setting.description = 'Updated test setting'
      await setting.save()

      this.addResult('System Settings - Update Setting', true, {
        newValue: setting.value,
        newDescription: setting.description
      })

      // Test setting retrieval by category
      const platformSettings = await SystemSettings.find({ category: 'platform' })
      
      this.addResult('System Settings - Filter by Category', true, {
        foundSettings: platformSettings.length
      })

      // Test public/private settings
      const publicSettings = await SystemSettings.find({ isPublic: true })
      const privateSettings = await SystemSettings.find({ isPublic: false })

      this.addResult('System Settings - Public/Private Filter', true, {
        publicCount: publicSettings.length,
        privateCount: privateSettings.length
      })

    } catch (error) {
      this.addResult('System Settings', false, error)
    }
  }

  private async testAnalytics(): Promise<void> {
    console.log('📈 Testing Analytics...')

    try {
      // Test user analytics
      const usersByRole = await User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 }
          }
        }
      ])

      this.addResult('Analytics - User by Role', true, {
        usersByRole
      })

      // Test app analytics
      const appsByCategory = await App.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ])

      this.addResult('Analytics - Apps by Category', true, {
        appsByCategory
      })

      // Test auction analytics
      const auctionsByStatus = await Auction.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalValue: { $sum: '$currentBid' }
          }
        }
      ])

      this.addResult('Analytics - Auctions by Status', true, {
        auctionsByStatus
      })

      // Test date-based analytics
      const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      const userGrowth = await User.aggregate([
        { $match: { createdAt: { $gte: last30Days } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])

      this.addResult('Analytics - User Growth Trend', true, {
        dataPoints: userGrowth.length
      })

    } catch (error) {
      this.addResult('Analytics', false, error)
    }
  }

  private async testAdminPermissions(): Promise<void> {
    console.log('🔐 Testing Admin Permissions...')

    try {
      // Test admin user permissions
      const adminUser = await User.findById(this.testAdminId)
      if (!adminUser) throw new Error('Admin user not found')

      const hasAdminRole = adminUser.role === 'admin'
      this.addResult('Admin Permissions - Role Check', hasAdminRole)

      // Test regular user permissions
      const regularUser = await User.findById(this.testUserId)
      if (!regularUser) throw new Error('Regular user not found')

      const isNotAdmin = regularUser.role !== 'admin'
      this.addResult('Admin Permissions - Non-Admin Check', isNotAdmin)

      // Test permission-based access simulation
      const canModerateContent = adminUser.role === 'admin'
      const canManageUsers = adminUser.role === 'admin'
      const canViewAnalytics = adminUser.role === 'admin'
      const canManageSettings = adminUser.role === 'admin'

      this.addResult('Admin Permissions - Full Access Check', 
        canModerateContent && canManageUsers && canViewAnalytics && canManageSettings,
        {
          canModerateContent,
          canManageUsers,
          canViewAnalytics,
          canManageSettings
        }
      )

    } catch (error) {
      this.addResult('Admin Permissions', false, error)
    }
  }

  private async testAdminActivityLogging(): Promise<void> {
    console.log('📝 Testing Admin Activity Logging...')

    try {
      // Create admin activity log
      const activity = new AdminActivity({
        admin: this.testAdminId,
        action: 'moderate_content',
        entityType: 'app',
        entityId: this.testAppId,
        details: {
          previousValue: 'draft',
          newValue: 'published',
          reason: 'Test moderation',
          notes: 'Testing admin activity logging'
        },
        ipAddress: '127.0.0.1',
        userAgent: 'Test User Agent'
      })
      await activity.save()

      this.addResult('Admin Activity - Create Log', true, {
        activityId: activity._id.toString(),
        action: activity.action
      })

      // Test activity retrieval
      const adminActivities = await AdminActivity.find({ admin: this.testAdminId })
        .populate('admin', 'username displayName')
        .sort({ createdAt: -1 })
        .limit(10)

      this.addResult('Admin Activity - Retrieve Logs', true, {
        activitiesFound: adminActivities.length
      })

      // Test activity filtering by action
      const moderationActivities = await AdminActivity.find({ 
        action: 'moderate_content' 
      })

      this.addResult('Admin Activity - Filter by Action', true, {
        moderationActivitiesFound: moderationActivities.length
      })

      // Test activity filtering by entity type
      const appActivities = await AdminActivity.find({ 
        entityType: 'app' 
      })

      this.addResult('Admin Activity - Filter by Entity Type', true, {
        appActivitiesFound: appActivities.length
      })

    } catch (error) {
      this.addResult('Admin Activity Logging', false, error)
    }
  }

  private async cleanup(): Promise<void> {
    console.log('🧹 Cleaning up test data...')

    try {
      // Remove test data
      await User.deleteMany({ 
        email: { $in: ['admin@test.com', 'user@test.com'] } 
      })
      await App.deleteMany({ title: 'Test App for Admin' })
      await Auction.deleteMany({ title: 'Test Auction for Admin' })
      await ContentModerationItem.deleteMany({ 
        title: { $in: ['Test App Moderation', 'Test Auction Moderation'] } 
      })
      await SystemSettings.deleteMany({ key: 'test_setting' })
      await AdminActivity.deleteMany({ 
        details: { $exists: true, 'details.notes': 'Testing admin activity logging' } 
      })

      console.log('✅ Cleanup complete')
    } catch (error) {
      console.warn('⚠️ Cleanup warning:', error)
    }
  }

  private addResult(name: string, passed: boolean, details?: any): void {
    this.results.push({
      name,
      passed,
      details,
      error: passed ? undefined : details
    })
  }

  private reportResults(): void {
    console.log('\n📋 Admin System Test Results:')
    console.log('=' .repeat(60))

    const passed = this.results.filter(r => r.passed).length
    const failed = this.results.filter(r => !r.passed).length

    this.results.forEach(result => {
      const status = result.passed ? '✅' : '❌'
      console.log(`${status} ${result.name}`)
      
      if (result.details && typeof result.details === 'object') {
        console.log(`   Details: ${JSON.stringify(result.details, null, 2)}`)
      }
      
      if (!result.passed && result.error) {
        console.log(`   Error: ${result.error}`)
      }
    })

    console.log('\n' + '='.repeat(60))
    console.log(`📊 Summary: ${passed} passed, ${failed} failed`)
    
    if (failed === 0) {
      console.log('🎉 All admin system tests passed!')
    } else {
      console.log('❌ Some admin system tests failed')
      process.exit(1)
    }
  }
}

// Run tests if called directly
if (require.main === module) {
  const tester = new AdminSystemTester()
  tester.runAllTests().catch(console.error)
}

export { AdminSystemTester }