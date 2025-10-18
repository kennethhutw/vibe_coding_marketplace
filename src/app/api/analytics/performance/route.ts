import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { UserBehaviorTrack } from '@/models/Analytics';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const performanceData = await request.json();
    
    // Validate performance data
    if (!performanceData.name || typeof performanceData.value !== 'number') {
      return NextResponse.json(
        { success: false, error: 'Invalid performance data' },
        { status: 400 }
      );
    }

    // Create user behavior track entry for performance metric
    const behaviorTrack = new UserBehaviorTrack({
      action: `performance_${performanceData.name}`,
      page: performanceData.url || request.headers.get('referer') || '/',
      metadata: {
        value: performanceData.value,
        timestamp: performanceData.timestamp || Date.now(),
        connectionType: performanceData.connectionType,
        url: performanceData.url,
      },
      sessionId: request.headers.get('x-session-id') || 'anonymous',
      timestamp: new Date(),
      userAgent: performanceData.userAgent || request.headers.get('user-agent'),
      ipAddress: request.ip || request.headers.get('x-forwarded-for') || 'unknown',
    });

    await behaviorTrack.save();

    // Log significant performance issues
    if (isSignificantPerformanceIssue(performanceData)) {
      console.warn('Performance issue detected:', {
        metric: performanceData.name,
        value: performanceData.value,
        url: performanceData.url,
        userAgent: performanceData.userAgent,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Performance tracking error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to track performance metric' },
      { status: 500 }
    );
  }
}

function isSignificantPerformanceIssue(data: any): boolean {
  const thresholds = {
    'long-task': 100, // Tasks longer than 100ms
    'layout-shift': 0.25, // CLS score > 0.25 (poor)
    'ttfb': 800, // TTFB > 800ms
    'fcp': 3000, // FCP > 3s (poor)
    'page-load-complete': 5000, // Page load > 5s
    'slow-resource': 3000, // Resources > 3s
    'large-resource': 5 * 1024 * 1024, // Resources > 5MB
    'api-call': 2000, // API calls > 2s
    'component-render': 50, // Component renders > 50ms
  };

  const threshold = thresholds[data.name as keyof typeof thresholds];
  return threshold !== undefined && data.value > threshold;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const url = new URL(request.url);
    const metric = url.searchParams.get('metric');
    const timeframe = url.searchParams.get('timeframe') || '24h';
    
    // Calculate time range
    const now = new Date();
    const timeRanges = {
      '1h': new Date(now.getTime() - 60 * 60 * 1000),
      '24h': new Date(now.getTime() - 24 * 60 * 60 * 1000),
      '7d': new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      '30d': new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
    };

    const startTime = timeRanges[timeframe as keyof typeof timeRanges] || timeRanges['24h'];

    // Build query
    const query: any = {
      action: { $regex: '^performance_' },
      timestamp: { $gte: startTime },
    };

    if (metric) {
      query.action = `performance_${metric}`;
    }

    // Get performance metrics
    const metrics = await UserBehaviorTrack.find(query)
      .sort({ timestamp: -1 })
      .limit(1000)
      .lean();

    // Aggregate data
    const aggregated = aggregatePerformanceMetrics(metrics);

    return NextResponse.json({
      success: true,
      data: aggregated,
      timeframe,
      count: metrics.length,
    });
  } catch (error) {
    console.error('Performance analytics error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch performance analytics' },
      { status: 500 }
    );
  }
}

function aggregatePerformanceMetrics(metrics: any[]) {
  const grouped = metrics.reduce((acc, metric) => {
    const action = metric.action.replace('performance_', ''); // Remove prefix
    if (!acc[action]) {
      acc[action] = [];
    }
    acc[action].push(metric.metadata?.value || 0);
    return acc;
  }, {} as Record<string, number[]>);

  const aggregated = Object.entries(grouped).map(([action, values]) => {
    const sorted = values.sort((a, b) => a - b);
    const count = values.length;
    const sum = values.reduce((a, b) => a + b, 0);
    
    return {
      metric: action,
      count,
      average: count > 0 ? sum / count : 0,
      median: count > 0 ? sorted[Math.floor(count / 2)] : 0,
      p95: count > 0 ? sorted[Math.floor(count * 0.95)] : 0,
      p99: count > 0 ? sorted[Math.floor(count * 0.99)] : 0,
      min: count > 0 ? sorted[0] : 0,
      max: count > 0 ? sorted[count - 1] : 0,
    };
  });

  return aggregated;
}