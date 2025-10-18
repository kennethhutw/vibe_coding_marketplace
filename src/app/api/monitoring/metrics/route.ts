/**
 * 指標查詢 API
 */

import { NextRequest, NextResponse } from 'next/server';
import { monitoring } from '@/lib/monitoring';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // 檢查管理員權限
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized access'
      }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const metricName = searchParams.get('name');
    const limit = parseInt(searchParams.get('limit') || '100', 10);
    const timeRange = searchParams.get('timeRange') || '1h'; // 1h, 24h, 7d, 30d

    // 獲取指標
    let metrics = monitoring.getMetrics(metricName || undefined, limit);

    // 時間範圍過濾
    const now = Date.now();
    let timeRangeMs = 60 * 60 * 1000; // 1 hour default

    switch (timeRange) {
      case '1h':
        timeRangeMs = 60 * 60 * 1000;
        break;
      case '24h':
        timeRangeMs = 24 * 60 * 60 * 1000;
        break;
      case '7d':
        timeRangeMs = 7 * 24 * 60 * 60 * 1000;
        break;
      case '30d':
        timeRangeMs = 30 * 24 * 60 * 60 * 1000;
        break;
    }

    const cutoffTime = now - timeRangeMs;
    metrics = metrics.filter(metric => 
      new Date(metric.timestamp).getTime() > cutoffTime
    );

    // 聚合統計
    const aggregatedStats = aggregateMetrics(metrics);

    // 記錄 API 請求
    monitoring.logApiRequest('GET', '/api/monitoring/metrics', 200, Date.now(), {
      userId: session.user.id,
      requestId: request.headers.get('x-request-id') || undefined
    });

    return NextResponse.json({
      success: true,
      metrics,
      aggregated: aggregatedStats,
      total: metrics.length,
      filters: {
        name: metricName,
        limit,
        timeRange
      }
    });

  } catch (error) {
    monitoring.logError(error as Error, {
      component: 'metrics-api',
      endpoint: '/api/monitoring/metrics'
    });

    return NextResponse.json({
      success: false,
      error: 'Failed to fetch metrics'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // 檢查認證
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized access'
      }, { status: 401 });
    }

    const body = await request.json();
    const { name, value, unit = 'count', tags } = body;

    if (!name || typeof value !== 'number') {
      return NextResponse.json({
        success: false,
        error: 'Invalid metric data'
      }, { status: 400 });
    }

    // 記錄指標
    monitoring.recordMetric(name, value, unit, {
      ...tags,
      userId: session.user.id
    });

    return NextResponse.json({
      success: true,
      message: 'Metric recorded successfully'
    });

  } catch (error) {
    monitoring.logError(error as Error, {
      component: 'metrics-api',
      endpoint: '/api/monitoring/metrics',
      method: 'POST'
    });

    return NextResponse.json({
      success: false,
      error: 'Failed to record metric'
    }, { status: 500 });
  }
}

function aggregateMetrics(metrics: any[]) {
  const grouped = metrics.reduce((acc, metric) => {
    if (!acc[metric.name]) {
      acc[metric.name] = [];
    }
    acc[metric.name].push(metric.value);
    return acc;
  }, {} as Record<string, number[]>);

  const aggregated = Object.entries(grouped).map(([name, values]) => ({
    name,
    count: values.length,
    sum: values.reduce((a, b) => a + b, 0),
    avg: values.reduce((a, b) => a + b, 0) / values.length,
    min: Math.min(...values),
    max: Math.max(...values),
    latest: values[values.length - 1]
  }));

  return aggregated;
}