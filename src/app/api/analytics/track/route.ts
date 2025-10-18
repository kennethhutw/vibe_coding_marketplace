import { NextRequest, NextResponse } from 'next/server';
import { AnalyticsService } from '@/lib/analytics';
import { connectDB } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { action, page, appId, auctionId, metadata } = body;

    if (!action || !page) {
      return NextResponse.json(
        { success: false, error: 'Action and page are required' },
        { status: 400 }
      );
    }

    // 獲取用戶會話信息
    const session = await getServerSession(authOptions);
    
    // 生成或獲取會話ID
    const sessionId = request.headers.get('x-session-id') || 
                     `anonymous_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 獲取用戶代理和IP地址
    const userAgent = request.headers.get('user-agent') || undefined;
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';

    // 記錄用戶行為
    await AnalyticsService.trackUserBehavior({
      userId: session?.user?.id,
      sessionId,
      action,
      page,
      appId,
      auctionId,
      metadata,
      userAgent,
      ipAddress
    });

    // 如果是應用程式相關的行為，更新應用程式統計
    if (appId && (action === 'view_app' || action === 'download_app')) {
      await AnalyticsService.updateAppUsageStats(appId);
    }

    // 如果是創作者相關的行為，更新創作者統計
    if (session?.user?.role === 'creator') {
      await AnalyticsService.updateCreatorActivityStats(session.user.id);
    }

    return NextResponse.json({
      success: true,
      message: 'Behavior tracked successfully'
    });

  } catch (error) {
    console.error('Analytics tracking error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to track behavior' },
      { status: 500 }
    );
  }
}

// 批量更新統計數據的端點
export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { type, date } = await request.json();
    const targetDate = date ? new Date(date) : new Date();

    switch (type) {
      case 'community':
        await AnalyticsService.updateCommunityEngagementStats(targetDate);
        break;
      
      case 'all':
        // 更新所有統計數據
        await AnalyticsService.updateCommunityEngagementStats(targetDate);
        
        // 獲取所有應用程式並更新統計
        const { App } = await import('@/models/App');
        const apps = await App.find({}, '_id');
        
        for (const app of apps) {
          await AnalyticsService.updateAppUsageStats(app._id.toString(), targetDate);
        }
        
        // 獲取所有創作者並更新統計
        const { User } = await import('@/models/User');
        const creators = await User.find({ role: 'creator' }, '_id');
        
        for (const creator of creators) {
          await AnalyticsService.updateCreatorActivityStats(creator._id.toString(), targetDate);
        }
        break;
      
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid update type' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      message: 'Statistics updated successfully'
    });

  } catch (error) {
    console.error('Analytics update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update statistics' },
      { status: 500 }
    );
  }
}