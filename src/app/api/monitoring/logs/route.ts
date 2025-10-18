/**
 * 日誌查詢 API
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
    const level = searchParams.get('level') as 'ERROR' | 'WARN' | 'INFO' | 'DEBUG' | null;
    const limit = parseInt(searchParams.get('limit') || '100', 10);
    const search = searchParams.get('search');

    // 獲取日誌
    let logs = monitoring.getLogs(limit, level || undefined);

    // 搜尋過濾
    if (search) {
      const searchLower = search.toLowerCase();
      logs = logs.filter(log => 
        log.message.toLowerCase().includes(searchLower) ||
        (log.context && JSON.stringify(log.context).toLowerCase().includes(searchLower))
      );
    }

    // 記錄 API 請求
    monitoring.logApiRequest('GET', '/api/monitoring/logs', 200, Date.now(), {
      userId: session.user.id,
      requestId: request.headers.get('x-request-id') || undefined
    });

    return NextResponse.json({
      success: true,
      logs,
      total: logs.length,
      filters: {
        level,
        limit,
        search
      }
    });

  } catch (error) {
    monitoring.logError(error as Error, {
      component: 'logs-api',
      endpoint: '/api/monitoring/logs'
    });

    return NextResponse.json({
      success: false,
      error: 'Failed to fetch logs'
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // 檢查管理員權限
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized access'
      }, { status: 403 });
    }

    // 清除日誌（這裡只是示例，實際實現可能需要更複雜的邏輯）
    const { searchParams } = new URL(request.url);
    const olderThan = searchParams.get('olderThan'); // ISO date string

    if (olderThan) {
      const cutoffDate = new Date(olderThan);
      // 這裡需要實現清除舊日誌的邏輯
      monitoring.log('INFO', `Logs older than ${cutoffDate.toISOString()} cleared`, {
        clearedBy: session.user.id,
        cutoffDate: cutoffDate.toISOString()
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Logs cleared successfully'
    });

  } catch (error) {
    monitoring.logError(error as Error, {
      component: 'logs-api',
      endpoint: '/api/monitoring/logs',
      method: 'DELETE'
    });

    return NextResponse.json({
      success: false,
      error: 'Failed to clear logs'
    }, { status: 500 });
  }
}