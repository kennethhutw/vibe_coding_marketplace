import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { AnalyticsService } from '@/lib/analytics';
import { connectDB } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 檢查用戶權限（管理員或創作者）
    if (session.user.role !== 'admin' && session.user.role !== 'creator') {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const type = searchParams.get('type') || 'overview';

    // 設置默認日期範圍（過去30天）
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    let data;

    switch (type) {
      case 'overview':
        data = await AnalyticsService.getAnalyticsData({ start, end });
        break;
      
      case 'creator':
        if (session.user.role === 'creator') {
          // 創作者只能查看自己的數據
          data = await getCreatorAnalytics(session.user.id, { start, end });
        } else {
          // 管理員可以查看所有創作者數據
          const creatorId = searchParams.get('creatorId');
          if (creatorId) {
            data = await getCreatorAnalytics(creatorId, { start, end });
          } else {
            data = await AnalyticsService.getAnalyticsData({ start, end });
          }
        }
        break;
      
      default:
        data = await AnalyticsService.getAnalyticsData({ start, end });
    }

    return NextResponse.json({
      success: true,
      data,
      dateRange: { start, end }
    });

  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function getCreatorAnalytics(creatorId: string, dateRange: { start: Date; end: Date }) {
  // 獲取創作者特定的分析數據
  const { CreatorActivityStats, AppUsageStats } = await import('@/models/Analytics');
  const { App } = await import('@/models/App');
  
  // 獲取創作者的應用程式
  const creatorApps = await App.find({ creator: creatorId });
  const appIds = creatorApps.map(app => app._id);

  // 創作者活躍度統計
  const activityStats = await CreatorActivityStats.find({
    creatorId,
    date: { $gte: dateRange.start, $lte: dateRange.end }
  }).sort({ date: 1 });

  // 應用程式使用統計
  const appStats = await AppUsageStats.find({
    appId: { $in: appIds },
    date: { $gte: dateRange.start, $lte: dateRange.end }
  }).populate('appId');

  // 聚合數據
  const totalStats = activityStats.reduce((acc, stat) => ({
    totalViews: acc.totalViews + stat.totalViews,
    totalDownloads: acc.totalDownloads + stat.totalDownloads,
    totalEarnings: acc.totalEarnings + stat.totalEarnings,
    appsPublished: acc.appsPublished + stat.appsPublished,
    auctionsCreated: acc.auctionsCreated + stat.auctionsCreated
  }), {
    totalViews: 0,
    totalDownloads: 0,
    totalEarnings: 0,
    appsPublished: 0,
    auctionsCreated: 0
  });

  return {
    summary: totalStats,
    activityTrends: activityStats.map(stat => ({
      date: stat.date.toISOString().split('T')[0],
      views: stat.totalViews,
      downloads: stat.totalDownloads,
      earnings: stat.totalEarnings
    })),
    appPerformance: appStats.map(stat => ({
      app: stat.appId,
      views: stat.views,
      downloads: stat.downloads,
      conversionRate: stat.conversionRate
    }))
  };
}