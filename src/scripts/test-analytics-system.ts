import { connectDB } from '@/lib/db';
import { AnalyticsService } from '@/lib/analytics';
import { 
  AppUsageStats, 
  CreatorActivityStats, 
  CommunityEngagementStats,
  UserBehaviorTrack 
} from '@/models/Analytics';
import { App } from '@/models/App';
import { User } from '@/models/User';

async function testAnalyticsSystem() {
  try {
    console.log('🔄 連接數據庫...');
    await connectDB();

    console.log('🧪 測試分析系統...');

    // 1. 測試用戶行為追蹤
    console.log('\n1. 測試用戶行為追蹤...');
    const trackingData = {
      sessionId: 'test_session_123',
      action: 'view_app',
      page: '/apps/test-app',
      appId: '507f1f77bcf86cd799439011',
      metadata: { testData: true }
    };

    const behaviorTrack = await AnalyticsService.trackUserBehavior(trackingData);
    console.log('✅ 用戶行為追蹤成功:', behaviorTrack._id);

    // 2. 測試應用程式使用統計更新
    console.log('\n2. 測試應用程式使用統計...');
    
    // 創建測試應用程式（如果不存在）
    let testApp = await App.findOne({ title: 'Test Analytics App' });
    if (!testApp) {
      // 創建測試用戶
      let testUser = await User.findOne({ email: 'test-creator@example.com' });
      if (!testUser) {
        testUser = new User({
          email: 'test-creator@example.com',
          username: 'test-creator',
          displayName: 'Test Creator',
          role: 'creator',
          stats: {
            appsCreated: 0,
            totalDownloads: 0,
            totalEarnings: 0,
            rating: 0,
            reviewCount: 0
          }
        });
        await testUser.save();
        console.log('✅ 測試創作者創建成功');
      }

      testApp = new App({
        title: 'Test Analytics App',
        description: 'A test app for analytics',
        creator: testUser._id,
        category: 'productivity',
        tags: ['test', 'analytics'],
        pricing: {
          type: 'free',
          currency: 'USD'
        },
        stats: {
          downloads: 0,
          views: 0,
          rating: 0,
          reviewCount: 0,
          favorites: 0
        },
        status: 'published'
      });
      await testApp.save();
      console.log('✅ 測試應用程式創建成功');
    }

    // 創建一些測試行為數據
    const testBehaviors = [
      {
        sessionId: 'session_1',
        action: 'view_app',
        page: `/apps/${testApp._id}`,
        appId: testApp._id.toString(),
        timestamp: new Date()
      },
      {
        sessionId: 'session_2',
        action: 'view_app',
        page: `/apps/${testApp._id}`,
        appId: testApp._id.toString(),
        timestamp: new Date()
      },
      {
        sessionId: 'session_1',
        action: 'download_app',
        page: `/apps/${testApp._id}`,
        appId: testApp._id.toString(),
        timestamp: new Date()
      }
    ];

    for (const behavior of testBehaviors) {
      const track = new UserBehaviorTrack(behavior);
      await track.save();
    }
    console.log('✅ 測試行為數據創建成功');

    // 更新應用程式統計
    const appStats = await AnalyticsService.updateAppUsageStats(testApp._id.toString());
    console.log('✅ 應用程式統計更新成功:', {
      views: appStats.views,
      downloads: appStats.downloads,
      uniqueVisitors: appStats.uniqueVisitors
    });

    // 3. 測試創作者活躍度統計
    console.log('\n3. 測試創作者活躍度統計...');
    const creatorStats = await AnalyticsService.updateCreatorActivityStats(testApp.creator.toString());
    console.log('✅ 創作者統計更新成功:', {
      totalViews: creatorStats.totalViews,
      totalDownloads: creatorStats.totalDownloads,
      appsPublished: creatorStats.appsPublished
    });

    // 4. 測試社區參與度統計
    console.log('\n4. 測試社區參與度統計...');
    const communityStats = await AnalyticsService.updateCommunityEngagementStats();
    console.log('✅ 社區統計更新成功:', {
      totalUsers: communityStats.totalUsers,
      activeUsers: communityStats.activeUsers,
      totalApps: communityStats.totalApps
    });

    // 5. 測試分析數據獲取
    console.log('\n5. 測試分析數據獲取...');
    const analyticsData = await AnalyticsService.getAnalyticsData({
      start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      end: new Date()
    });
    console.log('✅ 分析數據獲取成功:', {
      totalViews: analyticsData.appUsage.totalViews,
      totalDownloads: analyticsData.appUsage.totalDownloads,
      totalUsers: analyticsData.communityEngagement.totalUsers,
      topAppsCount: analyticsData.appUsage.topApps.length
    });

    // 6. 測試報告生成
    console.log('\n6. 測試報告生成...');
    const report = await AnalyticsService.generateReport('daily');
    console.log('✅ 報告生成成功:', {
      id: report._id,
      title: report.title,
      status: report.status,
      insightsCount: report.data?.insights?.length || 0
    });

    // 7. 測試數據查詢
    console.log('\n7. 測試數據查詢...');
    
    const appUsageCount = await AppUsageStats.countDocuments();
    const creatorActivityCount = await CreatorActivityStats.countDocuments();
    const communityEngagementCount = await CommunityEngagementStats.countDocuments();
    const behaviorTrackCount = await UserBehaviorTrack.countDocuments();

    console.log('✅ 數據統計:', {
      appUsageStats: appUsageCount,
      creatorActivityStats: creatorActivityCount,
      communityEngagementStats: communityEngagementCount,
      behaviorTracks: behaviorTrackCount
    });

    console.log('\n🎉 所有分析系統測試通過！');

  } catch (error) {
    console.error('❌ 測試失敗:', error);
  }
}

// 清理測試數據
async function cleanupTestData() {
  try {
    console.log('🧹 清理測試數據...');
    await connectDB();

    // 刪除測試應用程式
    await App.deleteMany({ title: 'Test Analytics App' });
    
    // 刪除測試用戶
    await User.deleteMany({ email: 'test-creator@example.com' });
    
    // 刪除測試統計數據
    await AppUsageStats.deleteMany({});
    await CreatorActivityStats.deleteMany({});
    await CommunityEngagementStats.deleteMany({});
    await UserBehaviorTrack.deleteMany({ sessionId: { $regex: /^(test_session|session_)/ } });

    console.log('✅ 測試數據清理完成');
  } catch (error) {
    console.error('❌ 清理失敗:', error);
  }
}

// 運行測試
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--cleanup')) {
    cleanupTestData();
  } else {
    testAnalyticsSystem();
  }
}

export { testAnalyticsSystem, cleanupTestData };