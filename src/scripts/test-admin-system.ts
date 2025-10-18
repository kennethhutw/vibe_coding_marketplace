import { connectDB } from '@/lib/db'
import { User, ContentModerationItem, SystemSettings, AdminActivity } from '@/models'

async function testAdminSystem() {
  try {
    await connectDB()
    console.log('Connected to database')

    // Test 1: Create admin user if not exists
    console.log('\n1. Testing admin user creation...')
    let adminUser = await User.findOne({ role: 'admin' })
    
    if (!adminUser) {
      adminUser = new User({
        email: 'admin@vibeplatform.com',
        username: 'admin',
        displayName: 'Platform Administrator',
        role: 'admin',
        profile: {
          bio: 'Platform administrator account'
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
      console.log('✅ Admin user created')
    } else {
      console.log('✅ Admin user already exists')
    }

    // Test 2: Create sample moderation items
    console.log('\n2. Testing content moderation items...')
    const moderationCount = await ContentModerationItem.countDocuments()
    
    if (moderationCount === 0) {
      const sampleItems = [
        {
          type: 'app',
          entityId: '507f1f77bcf86cd799439011', // Sample ObjectId
          title: '測試應用程式審核',
          description: '這是一個測試的應用程式審核項目',
          submittedBy: adminUser._id,
          priority: 'medium',
          status: 'pending'
        },
        {
          type: 'auction',
          entityId: '507f1f77bcf86cd799439012', // Sample ObjectId
          title: '測試拍賣審核',
          description: '這是一個測試的拍賣審核項目',
          submittedBy: adminUser._id,
          priority: 'high',
          status: 'pending',
          flags: [{
            type: 'inappropriate_content',
            reason: '內容不當',
            reportedBy: adminUser._id,
            reportedAt: new Date()
          }]
        }
      ]

      await ContentModerationItem.insertMany(sampleItems)
      console.log('✅ Sample moderation items created')
    } else {
      console.log('✅ Moderation items already exist')
    }

    // Test 3: Create sample system settings
    console.log('\n3. Testing system settings...')
    const settingsCount = await SystemSettings.countDocuments()
    
    if (settingsCount === 0) {
      const sampleSettings = [
        {
          category: 'platform',
          key: 'max_upload_size',
          value: 10485760, // 10MB
          description: '最大檔案上傳大小（位元組）',
          type: 'number',
          isPublic: true,
          updatedBy: adminUser._id
        },
        {
          category: 'payment',
          key: 'platform_fee_rate',
          value: 0.05, // 5%
          description: '平台手續費率',
          type: 'number',
          isPublic: false,
          updatedBy: adminUser._id
        },
        {
          category: 'moderation',
          key: 'auto_approve_threshold',
          value: 4.5,
          description: '自動批准的評分門檻',
          type: 'number',
          isPublic: false,
          updatedBy: adminUser._id
        },
        {
          category: 'notification',
          key: 'email_templates',
          value: {
            welcome: 'welcome_template',
            auction_won: 'auction_won_template',
            payment_received: 'payment_received_template'
          },
          description: '電子郵件模板配置',
          type: 'object',
          isPublic: false,
          updatedBy: adminUser._id
        }
      ]

      await SystemSettings.insertMany(sampleSettings)
      console.log('✅ Sample system settings created')
    } else {
      console.log('✅ System settings already exist')
    }

    // Test 4: Create sample admin activity
    console.log('\n4. Testing admin activity logging...')
    const activityCount = await AdminActivity.countDocuments()
    
    if (activityCount === 0) {
      const sampleActivity = new AdminActivity({
        admin: adminUser._id,
        action: 'update_settings',
        entityType: 'settings',
        entityId: '507f1f77bcf86cd799439013', // Sample ObjectId
        details: {
          previousValue: { value: 0.03 },
          newValue: { value: 0.05 },
          reason: '調整平台手續費率',
          notes: '根據市場情況調整'
        },
        ipAddress: '127.0.0.1',
        userAgent: 'Test Script'
      })

      await sampleActivity.save()
      console.log('✅ Sample admin activity created')
    } else {
      console.log('✅ Admin activity already exists')
    }

    // Test 5: Verify indexes
    console.log('\n5. Testing database indexes...')
    const collections = [
      { name: 'ContentModerationItem', model: ContentModerationItem },
      { name: 'SystemSettings', model: SystemSettings },
      { name: 'AdminActivity', model: AdminActivity }
    ]

    for (const collection of collections) {
      const indexes = await collection.model.collection.getIndexes()
      console.log(`✅ ${collection.name} indexes:`, Object.keys(indexes).length)
    }

    // Test 6: Test queries
    console.log('\n6. Testing admin queries...')
    
    const pendingModerations = await ContentModerationItem.countDocuments({ status: 'pending' })
    console.log(`✅ Pending moderations: ${pendingModerations}`)
    
    const publicSettings = await SystemSettings.countDocuments({ isPublic: true })
    console.log(`✅ Public settings: ${publicSettings}`)
    
    const recentActivities = await AdminActivity.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    })
    console.log(`✅ Recent activities (24h): ${recentActivities}`)

    console.log('\n🎉 Admin system test completed successfully!')

  } catch (error) {
    console.error('❌ Admin system test failed:', error)
    throw error
  }
}

// Run the test
if (require.main === module) {
  testAdminSystem()
    .then(() => {
      console.log('Test completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('Test failed:', error)
      process.exit(1)
    })
}

export default testAdminSystem