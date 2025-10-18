import { AnalyticsService } from './analytics';
import { App } from '@/models/App';
import { User } from '@/models/User';
import { connectDB } from './db';

export class AnalyticsScheduler {
  private static isRunning = false;

  // 每日統計更新任務
  static async runDailyUpdate() {
    if (this.isRunning) {
      console.log('Analytics update already running, skipping...');
      return;
    }

    try {
      this.isRunning = true;
      console.log('Starting daily analytics update...');
      
      await connectDB();
      
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);

      // 更新社區參與度統計
      console.log('Updating community engagement stats...');
      await AnalyticsService.updateCommunityEngagementStats(yesterday);

      // 更新所有應用程式的使用統計
      console.log('Updating app usage stats...');
      const apps = await App.find({}, '_id').lean();
      
      for (const app of apps) {
        try {
          await AnalyticsService.updateAppUsageStats(app._id.toString(), yesterday);
        } catch (error) {
          console.error(`Error updating stats for app ${app._id}:`, error);
        }
      }

      // 更新所有創作者的活躍度統計
      console.log('Updating creator activity stats...');
      const creators = await User.find({ role: 'creator' }, '_id').lean();
      
      for (const creator of creators) {
        try {
          await AnalyticsService.updateCreatorActivityStats(creator._id.toString(), yesterday);
        } catch (error) {
          console.error(`Error updating stats for creator ${creator._id}:`, error);
        }
      }

      console.log('Daily analytics update completed successfully');
      
    } catch (error) {
      console.error('Error in daily analytics update:', error);
    } finally {
      this.isRunning = false;
    }
  }

  // 每週報告生成任務
  static async generateWeeklyReport() {
    try {
      console.log('Generating weekly report...');
      const report = await AnalyticsService.generateReport('weekly');
      console.log('Weekly report generated:', report._id);
      return report;
    } catch (error) {
      console.error('Error generating weekly report:', error);
      throw error;
    }
  }

  // 每月報告生成任務
  static async generateMonthlyReport() {
    try {
      console.log('Generating monthly report...');
      const report = await AnalyticsService.generateReport('monthly');
      console.log('Monthly report generated:', report._id);
      return report;
    } catch (error) {
      console.error('Error generating monthly report:', error);
      throw error;
    }
  }

  // 清理舊數據任務
  static async cleanupOldData() {
    try {
      console.log('Starting analytics data cleanup...');
      await connectDB();

      const { UserBehaviorTrack } = await import('@/models/Analytics');
      
      // 刪除90天前的用戶行為追蹤數據
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      
      const deleteResult = await UserBehaviorTrack.deleteMany({
        timestamp: { $lt: ninetyDaysAgo }
      });

      console.log(`Cleaned up ${deleteResult.deletedCount} old behavior tracking records`);
      
    } catch (error) {
      console.error('Error in analytics data cleanup:', error);
    }
  }

  // 啟動定時任務
  static startScheduler() {
    console.log('Starting analytics scheduler...');

    // 每天凌晨2點執行每日更新
    const dailyInterval = setInterval(() => {
      const now = new Date();
      if (now.getHours() === 2 && now.getMinutes() === 0) {
        this.runDailyUpdate();
      }
    }, 60000); // 每分鐘檢查一次

    // 每週一凌晨3點生成週報告
    const weeklyInterval = setInterval(() => {
      const now = new Date();
      if (now.getDay() === 1 && now.getHours() === 3 && now.getMinutes() === 0) {
        this.generateWeeklyReport();
      }
    }, 60000);

    // 每月1號凌晨4點生成月報告
    const monthlyInterval = setInterval(() => {
      const now = new Date();
      if (now.getDate() === 1 && now.getHours() === 4 && now.getMinutes() === 0) {
        this.generateMonthlyReport();
      }
    }, 60000);

    // 每週日凌晨5點清理舊數據
    const cleanupInterval = setInterval(() => {
      const now = new Date();
      if (now.getDay() === 0 && now.getHours() === 5 && now.getMinutes() === 0) {
        this.cleanupOldData();
      }
    }, 60000);

    // 返回清理函數
    return () => {
      clearInterval(dailyInterval);
      clearInterval(weeklyInterval);
      clearInterval(monthlyInterval);
      clearInterval(cleanupInterval);
      console.log('Analytics scheduler stopped');
    };
  }

  // 手動觸發統計更新（用於測試或管理員操作）
  static async manualUpdate(type: 'daily' | 'weekly' | 'monthly' | 'cleanup' = 'daily') {
    switch (type) {
      case 'daily':
        await this.runDailyUpdate();
        break;
      case 'weekly':
        await this.generateWeeklyReport();
        break;
      case 'monthly':
        await this.generateMonthlyReport();
        break;
      case 'cleanup':
        await this.cleanupOldData();
        break;
    }
  }
}

// 在生產環境中啟動調度器
if (process.env.NODE_ENV === 'production') {
  AnalyticsScheduler.startScheduler();
}