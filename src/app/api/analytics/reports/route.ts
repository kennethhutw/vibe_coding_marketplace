import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { AnalyticsService } from '@/lib/analytics';
import { AnalyticsReport } from '@/models/Analytics';
import { connectDB } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');

    const query: any = {};
    if (type) {
      query.type = type;
    }

    const reports = await AnalyticsReport.find(query)
      .populate('generatedBy', 'username displayName')
      .sort({ generatedAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await AnalyticsReport.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: {
        reports,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get reports error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get reports' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { type, customDateRange } = await request.json();

    if (!type || !['daily', 'weekly', 'monthly', 'custom'].includes(type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid report type' },
        { status: 400 }
      );
    }

    let report;

    if (type === 'custom' && customDateRange) {
      // 自定義日期範圍報告
      const { start, end, title } = customDateRange;
      
      if (!start || !end || !title) {
        return NextResponse.json(
          { success: false, error: 'Custom report requires start, end dates and title' },
          { status: 400 }
        );
      }

      report = new AnalyticsReport({
        title,
        type: 'custom',
        dateRange: {
          start: new Date(start),
          end: new Date(end)
        },
        generatedBy: session.user.id,
        status: 'generating'
      });

      await report.save();

      try {
        const analyticsData = await AnalyticsService.getAnalyticsData({
          start: new Date(start),
          end: new Date(end)
        });

        const insights = generateCustomInsights(analyticsData);
        const charts = generateCustomCharts(analyticsData);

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

      } catch (error) {
        report.status = 'failed';
        await report.save();
        throw error;
      }
    } else {
      // 標準報告類型
      report = await AnalyticsService.generateReport(type as any, session.user.id);
    }

    return NextResponse.json({
      success: true,
      data: report
    });

  } catch (error) {
    console.error('Generate report error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}

function generateCustomInsights(data: any): string[] {
  const insights: string[] = [];

  if (data.appUsage.totalViews > 0) {
    const conversionRate = (data.appUsage.totalDownloads / data.appUsage.totalViews) * 100;
    insights.push(`自定義期間內應用程式轉換率為 ${conversionRate.toFixed(1)}%`);
  }

  if (data.communityEngagement.engagementRate > 50) {
    insights.push('自定義期間內社區參與度表現優秀');
  }

  if (data.appUsage.topApps.length > 0) {
    insights.push(`最受歡迎的應用程式是 "${data.appUsage.topApps[0].app.title}"`);
  }

  return insights;
}

function generateCustomCharts(data: any): any[] {
  return [
    {
      type: 'line',
      title: '應用程式瀏覽和下載趨勢',
      data: data.appUsage.trends
    },
    {
      type: 'bar',
      title: '熱門應用程式排行',
      data: data.appUsage.topApps.slice(0, 10)
    },
    {
      type: 'area',
      title: '社區參與度變化',
      data: data.communityEngagement.trends
    },
    {
      type: 'pie',
      title: '創作者活躍度分布',
      data: data.creatorActivity.topCreators.slice(0, 5).map((creator: any) => ({
        name: creator.creator.displayName || creator.creator.username,
        value: creator.totalViews
      }))
    }
  ];
}