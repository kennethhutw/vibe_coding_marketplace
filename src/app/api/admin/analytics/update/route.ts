import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { AnalyticsScheduler } from '@/lib/analytics-scheduler';
import { connectDB } from '@/lib/db';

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

    const { type } = await request.json();

    if (!type || !['daily', 'weekly', 'monthly', 'cleanup'].includes(type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid update type' },
        { status: 400 }
      );
    }

    // 手動觸發統計更新
    await AnalyticsScheduler.manualUpdate(type as any);

    return NextResponse.json({
      success: true,
      message: `${type} analytics update completed successfully`
    });

  } catch (error) {
    console.error('Analytics update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update analytics' },
      { status: 500 }
    );
  }
}