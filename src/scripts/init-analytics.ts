import { connectDB } from '@/lib/db';
import { AnalyticsService } from '@/lib/analytics';
import { 
  AppUsageStats, 
  CreatorActivityStats, 
  CommunityEngagementStats,
  UserBehaviorTrack 
} from '@/models/Analytics';

async function initializeAnalytics() {
  try {
    console.log('🔄 初始化分析系統...');
    await connectDB();

    // 1. 創建一些示例用戶行為數據
    console.log('📊 創建示例數據...');
    
    const sampleBehaviors = [
      {
        sessionId: 'demo_session_1',
        action: 'page_view',
        page: '/',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1天前
      },
      {
        sessionId: 'demo_session_2',
        action: 'page_view',
        page: '/apps',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000) // 12小時前
      },
      {
        sessionId: 'demo_session_3',
        action: 'search',
        page: '/search',
        metadata: { query: 'productivity apps', resultsCount: 15 },
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000) // 6小時前
      },
      {
        sessionId: 'demo_session_4',
        action: 'view_app',
        page: '/apps/demo-app',
        metadata: { appTitle: 'Demo App' },
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2小時前
      },
      {
        sessionId: 'demo_session_5',
        action: 'download_app',
        page: '/apps/demo-app',
        metadata: { appTitle: 'Demo App' },
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000) // 1小時前
      }
    ];

    // 清理舊的示例數據
    await UserBehaviorTrack.deleteMany({ sessionId: { $regex: /^demo_session/ } });

    // 插入新的示例數據
    for (const behavior of sampleBehaviors) {
      const track = new UserBehaviorTrack(behavior);
      await track.save();
    }

    console.log('✅ 示例數據創建完成');

    // 2. 更新社區參與度統計
    console.log('📈 更新社區統計...');
    await AnalyticsService.updateCommunityEngagementStats();
    console.log('✅ 社區統計更新完成');

    // 3. 生成示例報告
    console.log('📋 生成示例報告...');
    const report = await AnalyticsService.generateReport('daily');
    console.log('✅ 示例報告生成完成:', report.title);

    // 4. 顯示統計摘要
    console.log('\n📊 統計摘要:');
    
    const appUsageCount = await AppUsageStats.countDocuments();
    const creatorActivityCount = await CreatorActivityStats.countDocuments();
    const communityEngagementCount = await CommunityEngagementStats.countDocuments();
    const behaviorTrackCount = await UserBehaviorTrack.countDocuments();

    console.log(`- 應用程式使用統計: ${appUsageCount} 條記錄`);
    console.log(`- 創作者活躍度統計: ${creatorActivityCount} 條記錄`);
    console.log(`- 社區參與度統計: ${communityEngagementCount} 條記錄`);
    console.log(`- 用戶行為追蹤: ${behaviorTrackCount} 條記錄`);

    console.log('\n🎉 分析系統初始化完成！');
    console.log('💡 提示: 訪問 /admin/analytics 查看分析儀表板');

  } catch (error) {
    console.error('❌ 初始化失敗:', error);
    process.exit(1);
  }
}

// 運行初始化
if (require.main === module) {
  initializeAnalytics().then(() => {
    process.exit(0);
  });
}

export { initializeAnalytics };