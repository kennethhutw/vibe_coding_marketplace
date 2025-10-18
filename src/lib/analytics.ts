import { 
  AppUsageStats, 
  CreatorActivityStats, 
  CommunityEngagementStats, 
  UserBehaviorTrack,
  AnalyticsReport,
  IAppUsageStats,
  ICreatorActivityStats,
  ICommunityEngagementStats,
  IUserBehaviorTrack
} from '@/models/Analytics';
import { App } from '@/models/App';
import { User } from '@/models/User';
import { Auction } from '@/models/Auction';
import { Investment } from '@/models/Investment';
import { WishlistItem } from '@/models/WishlistItem';
import { Review } from '@/models/Review';
import mongoose from 'mongoose';

export interface AnalyticsData {
  appUsage: {
    totalViews: number;
    totalDownloads: number;
    topApps: Array<{
      app: any;
      views: number;
      downloads: number;
    }>;
    trends: Array<{
      date: string;
      views: number;
      downloads: number;
    }>;
  };
  creatorActivity: {
    totalCreators: number;
    activeCreators: number;
    topCreators: Array<{
      creator: any;
      appsCount: number;
      totalViews: number;
      totalEarnings: number;
      rating: number;
    }>;
    activityTrends: Array<{
      date: string;
      activeCreators: number;
      newApps: number;
    }>;
  };
  communityEngagement: {
    totalUsers: number;
    activeUsers: number;
    newRegistrations: number;
    engagementRate: number;
    trends: Array<{
      date: string;
      activeUsers: number;
      newRegistrations: number;
      totalBids: number;
      totalInvestments: number;
    }>;
  };
}

export class AnalyticsService {
  // 記錄用戶行為
  static async trackUserBehavior(data: {
    userId?: string;
    sessionId: string;
    action: string;
    page: string;
    appId?: string;
    auctionId?: string;
    metadata?: Record<string, any>;
    userAgent?: string;
    ipAddress?: string;
  }) {
    try {
      const track = new UserBehaviorTrack({
        userId: data.userId ? new mongoose.Types.ObjectId(data.userId) : undefined,
        sessionId: data.sessionId,
        action: data.action,
        page: data.page,
        appId: data.appId ? new mongoose.Types.ObjectId(data.appId) : undefined,
        auctionId: data.auctionId ? new mongoose.Types.ObjectId(data.auctionId) : undefined,
        metadata: data.metadata,
        userAgent: data.userAgent,
        ipAddress: data.ipAddress,
        timestamp: new Date()
      });

      await track.save();
      return track;
    } catch (error) {
      console.error('Error tracking user behavior:', error);
      throw error;
    }
  }

  // 更新應用程式使用統計
  static async updateAppUsageStats(appId: string, date: Date = new Date()) {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      // 計算當日統計數據
      const views = await UserBehaviorTrack.countDocuments({
        appId: new mongoose.Types.ObjectId(appId),
        action: 'view_app',
        timestamp: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      const downloads = await UserBehaviorTrack.countDocuments({
        appId: new mongoose.Types.ObjectId(appId),
        action: 'download_app',
        timestamp: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      const uniqueVisitors = await UserBehaviorTrack.distinct('sessionId', {
        appId: new mongoose.Types.ObjectId(appId),
        timestamp: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      }).then(sessions => sessions.length);

      // 計算平均會話時間和跳出率
      const sessionStats = await this.calculateSessionStats(appId, startOfDay);

      const stats = await AppUsageStats.findOneAndUpdate(
        { appId: new mongoose.Types.ObjectId(appId), date: startOfDay },
        {
          views,
          downloads,
          uniqueVisitors,
          averageSessionTime: sessionStats.averageSessionTime,
          bounceRate: sessionStats.bounceRate,
          conversionRate: downloads > 0 ? (downloads / views) * 100 : 0
        },
        { upsert: true, new: true }
      );

      return stats;
    } catch (error) {
      console.error('Error updating app usage stats:', error);
      throw error;
    }
  }

  // 更新創作者活躍度統計
  static async updateCreatorActivityStats(creatorId: string, date: Date = new Date()) {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      // 獲取創作者的應用程式
      const creatorApps = await App.find({ creator: new mongoose.Types.ObjectId(creatorId) });
      const appIds = creatorApps.map(app => app._id);

      // 計算統計數據
      const appsPublished = await App.countDocuments({
        creator: new mongoose.Types.ObjectId(creatorId),
        createdAt: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      const auctionsCreated = await Auction.countDocuments({
        creator: new mongoose.Types.ObjectId(creatorId),
        createdAt: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      const totalViews = await UserBehaviorTrack.countDocuments({
        appId: { $in: appIds },
        action: 'view_app',
        timestamp: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      const totalDownloads = await UserBehaviorTrack.countDocuments({
        appId: { $in: appIds },
        action: 'download_app',
        timestamp: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      // 計算總收益（來自拍賣和投資）
      const totalEarnings = await this.calculateCreatorEarnings(creatorId, startOfDay);

      // 計算社區互動數
      const communityInteractions = await this.calculateCommunityInteractions(creatorId, startOfDay);

      // 獲取創作者評分
      const creator = await User.findById(creatorId);
      const rating = creator?.stats?.rating || 0;

      const stats = await CreatorActivityStats.findOneAndUpdate(
        { creatorId: new mongoose.Types.ObjectId(creatorId), date: startOfDay },
        {
          appsPublished,
          auctionsCreated,
          totalViews,
          totalDownloads,
          totalEarnings,
          communityInteractions,
          responseTime: 0, // 需要實現回應時間計算
          rating
        },
        { upsert: true, new: true }
      );

      return stats;
    } catch (error) {
      console.error('Error updating creator activity stats:', error);
      throw error;
    }
  }

  // 更新社區參與度統計
  static async updateCommunityEngagementStats(date: Date = new Date()) {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const totalUsers = await User.countDocuments();
      
      // 活躍用戶（過去7天有活動）
      const sevenDaysAgo = new Date(startOfDay.getTime() - 7 * 24 * 60 * 60 * 1000);
      const activeUsers = await UserBehaviorTrack.distinct('userId', {
        timestamp: { $gte: sevenDaysAgo, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      }).then(users => users.filter(u => u).length);

      const newRegistrations = await User.countDocuments({
        createdAt: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      const totalApps = await App.countDocuments();
      const newApps = await App.countDocuments({
        createdAt: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      const totalAuctions = await Auction.countDocuments();
      const activeAuctions = await Auction.countDocuments({
        status: 'active',
        endTime: { $gt: new Date() }
      });

      const totalBids = await UserBehaviorTrack.countDocuments({
        action: 'place_bid',
        timestamp: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      const totalInvestments = await Investment.countDocuments({
        createdAt: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
      });

      const totalWishlistItems = await WishlistItem.countDocuments();

      // 計算平均評分
      const avgRatingResult = await Review.aggregate([
        { $group: { _id: null, averageRating: { $avg: '$rating' } } }
      ]);
      const averageRating = avgRatingResult[0]?.averageRating || 0;

      const totalReviews = await Review.countDocuments();

      const stats = await CommunityEngagementStats.findOneAndUpdate(
        { date: startOfDay },
        {
          totalUsers,
          activeUsers,
          newRegistrations,
          totalApps,
          newApps,
          totalAuctions,
          activeAuctions,
          totalBids,
          totalInvestments,
          totalWishlistItems,
          averageRating,
          totalReviews
        },
        { upsert: true, new: true }
      );

      return stats;
    } catch (error) {
      console.error('Error updating community engagement stats:', error);
      throw error;
    }
  }

  // 獲取分析數據
  static async getAnalyticsData(dateRange: { start: Date; end: Date }): Promise<AnalyticsData> {
    try {
      // 應用程式使用統計
      const appUsageStats = await AppUsageStats.aggregate([
        {
          $match: {
            date: { $gte: dateRange.start, $lte: dateRange.end }
          }
        },
        {
          $group: {
            _id: null,
            totalViews: { $sum: '$views' },
            totalDownloads: { $sum: '$downloads' }
          }
        }
      ]);

      const topApps = await AppUsageStats.aggregate([
        {
          $match: {
            date: { $gte: dateRange.start, $lte: dateRange.end }
          }
        },
        {
          $group: {
            _id: '$appId',
            views: { $sum: '$views' },
            downloads: { $sum: '$downloads' }
          }
        },
        {
          $lookup: {
            from: 'apps',
            localField: '_id',
            foreignField: '_id',
            as: 'app'
          }
        },
        { $unwind: '$app' },
        { $sort: { views: -1 } },
        { $limit: 10 }
      ]);

      const appTrends = await AppUsageStats.aggregate([
        {
          $match: {
            date: { $gte: dateRange.start, $lte: dateRange.end }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            views: { $sum: '$views' },
            downloads: { $sum: '$downloads' }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      // 創作者活躍度統計
      const creatorStats = await CreatorActivityStats.aggregate([
        {
          $match: {
            date: { $gte: dateRange.start, $lte: dateRange.end }
          }
        },
        {
          $group: {
            _id: null,
            totalCreators: { $addToSet: '$creatorId' },
            activeCreators: {
              $sum: {
                $cond: [
                  { $gt: ['$communityInteractions', 0] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]);

      const topCreators = await CreatorActivityStats.aggregate([
        {
          $match: {
            date: { $gte: dateRange.start, $lte: dateRange.end }
          }
        },
        {
          $group: {
            _id: '$creatorId',
            appsCount: { $sum: '$appsPublished' },
            totalViews: { $sum: '$totalViews' },
            totalEarnings: { $sum: '$totalEarnings' },
            rating: { $avg: '$rating' }
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'creator'
          }
        },
        { $unwind: '$creator' },
        { $sort: { totalViews: -1 } },
        { $limit: 10 }
      ]);

      // 社區參與度統計
      const communityStats = await CommunityEngagementStats.find({
        date: { $gte: dateRange.start, $lte: dateRange.end }
      }).sort({ date: -1 }).limit(1);

      const communityTrends = await CommunityEngagementStats.find({
        date: { $gte: dateRange.start, $lte: dateRange.end }
      }).sort({ date: 1 });

      return {
        appUsage: {
          totalViews: appUsageStats[0]?.totalViews || 0,
          totalDownloads: appUsageStats[0]?.totalDownloads || 0,
          topApps: topApps.map(item => ({
            app: item.app,
            views: item.views,
            downloads: item.downloads
          })),
          trends: appTrends.map(item => ({
            date: item._id,
            views: item.views,
            downloads: item.downloads
          }))
        },
        creatorActivity: {
          totalCreators: creatorStats[0]?.totalCreators?.length || 0,
          activeCreators: creatorStats[0]?.activeCreators || 0,
          topCreators: topCreators.map(item => ({
            creator: item.creator,
            appsCount: item.appsCount,
            totalViews: item.totalViews,
            totalEarnings: item.totalEarnings,
            rating: item.rating
          })),
          activityTrends: communityTrends.map(item => ({
            date: item.date.toISOString().split('T')[0],
            activeCreators: item.activeUsers,
            newApps: item.newApps
          }))
        },
        communityEngagement: {
          totalUsers: communityStats[0]?.totalUsers || 0,
          activeUsers: communityStats[0]?.activeUsers || 0,
          newRegistrations: communityStats[0]?.newRegistrations || 0,
          engagementRate: communityStats[0] ? 
            (communityStats[0].activeUsers / communityStats[0].totalUsers) * 100 : 0,
          trends: communityTrends.map(item => ({
            date: item.date.toISOString().split('T')[0],
            activeUsers: item.activeUsers,
            newRegistrations: item.newRegistrations,
            totalBids: item.totalBids,
            totalInvestments: item.totalInvestments
          }))
        }
      };
    } catch (error) {
      console.error('Error getting analytics data:', error);
      throw error;
    }
  }

  // 生成自動化報告
  static async generateReport(type: 'daily' | 'weekly' | 'monthly', generatedBy?: string) {
    try {
      const now = new Date();
      let start: Date, end: Date, title: string;

      switch (type) {
        case 'daily':
          start = new Date(now);
          start.setHours(0, 0, 0, 0);
          end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
          title = `每日報告 - ${start.toISOString().split('T')[0]}`;
          break;
        case 'weekly':
          start = new Date(now);
          start.setDate(now.getDate() - 7);
          start.setHours(0, 0, 0, 0);
          end = new Date(now);
          end.setHours(23, 59, 59, 999);
          title = `週報告 - ${start.toISOString().split('T')[0]} 至 ${end.toISOString().split('T')[0]}`;
          break;
        case 'monthly':
          start = new Date(now.getFullYear(), now.getMonth(), 1);
          end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          title = `月報告 - ${start.getFullYear()}年${start.getMonth() + 1}月`;
          break;
      }

      const report = new AnalyticsReport({
        title,
        type,
        dateRange: { start, end },
        generatedBy: generatedBy ? new mongoose.Types.ObjectId(generatedBy) : undefined,
        status: 'generating'
      });

      await report.save();

      try {
        const analyticsData = await this.getAnalyticsData({ start, end });
        
        // 生成洞察
        const insights = this.generateInsights(analyticsData);

        // 準備圖表數據
        const charts = [
          {
            type: 'line',
            title: '應用程式瀏覽趨勢',
            data: analyticsData.appUsage.trends
          },
          {
            type: 'bar',
            title: '熱門應用程式',
            data: analyticsData.appUsage.topApps.slice(0, 5)
          },
          {
            type: 'line',
            title: '社區參與度趨勢',
            data: analyticsData.communityEngagement.trends
          }
        ];

        report.data = {
          summary: {
            totalViews: analyticsData.appUsage.totalViews,
            totalDownloads: analyticsData.appUsage.totalDownloads,
            totalUsers: analyticsData.communityEngagement.totalUsers,
            activeUsers: analyticsData.communityEngagement.activeUsers,
            engagementRate: analyticsData.communityEngagement.engagementRate
          },
          charts,
          insights
        };
        report.status = 'completed';
        
        await report.save();
        return report;
      } catch (error) {
        report.status = 'failed';
        await report.save();
        throw error;
      }
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  }

  // 私有輔助方法
  private static async calculateSessionStats(appId: string, date: Date) {
    // 簡化實現，實際應該計算真實的會話統計
    return {
      averageSessionTime: 180, // 3 minutes
      bounceRate: 35 // 35%
    };
  }

  private static async calculateCreatorEarnings(creatorId: string, date: Date) {
    // 計算創作者當日收益
    const earnings = await Investment.aggregate([
      {
        $lookup: {
          from: 'apps',
          localField: 'app',
          foreignField: '_id',
          as: 'appData'
        }
      },
      { $unwind: '$appData' },
      {
        $match: {
          'appData.creator': new mongoose.Types.ObjectId(creatorId),
          createdAt: { 
            $gte: date, 
            $lt: new Date(date.getTime() + 24 * 60 * 60 * 1000) 
          }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    return earnings[0]?.total || 0;
  }

  private static async calculateCommunityInteractions(creatorId: string, date: Date) {
    // 計算創作者的社區互動數（評論、回覆等）
    return await UserBehaviorTrack.countDocuments({
      userId: new mongoose.Types.ObjectId(creatorId),
      action: { $in: ['comment', 'reply', 'like', 'share'] },
      timestamp: { 
        $gte: date, 
        $lt: new Date(date.getTime() + 24 * 60 * 60 * 1000) 
      }
    });
  }

  private static generateInsights(data: AnalyticsData): string[] {
    const insights: string[] = [];

    // 應用程式使用洞察
    if (data.appUsage.totalViews > 0) {
      const conversionRate = (data.appUsage.totalDownloads / data.appUsage.totalViews) * 100;
      insights.push(`應用程式轉換率為 ${conversionRate.toFixed(1)}%`);
    }

    // 社區參與度洞察
    if (data.communityEngagement.engagementRate > 50) {
      insights.push('社區參與度表現優秀，超過50%的用戶保持活躍');
    } else if (data.communityEngagement.engagementRate < 20) {
      insights.push('社區參與度較低，建議加強用戶互動功能');
    }

    // 創作者活躍度洞察
    const creatorEngagementRate = data.creatorActivity.totalCreators > 0 ? 
      (data.creatorActivity.activeCreators / data.creatorActivity.totalCreators) * 100 : 0;
    
    if (creatorEngagementRate > 70) {
      insights.push('創作者活躍度很高，平台生態健康');
    }

    return insights;
  }
}