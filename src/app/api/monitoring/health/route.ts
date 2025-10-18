/**
 * 系統健康檢查 API
 */

import { NextRequest, NextResponse } from 'next/server';
import { monitoring } from '@/lib/monitoring';
import { systemIntegration } from '@/lib/integration';
import { connectDB } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    // 獲取系統整合狀態
    const systemStatus = systemIntegration.getSystemStatus();
    
    // 獲取監控健康狀態
    const monitoringHealth = monitoring.getHealthStatus();
    
    // 檢查數據庫連接
    let databaseHealth = false;
    try {
      await connectDB();
      databaseHealth = true;
    } catch (error) {
      monitoring.logError(error as Error, { component: 'health-check' });
    }
    
    // 檢查系統資源
    const memoryUsage = process.memoryUsage();
    const uptime = process.uptime();
    
    const healthData = {
      status: monitoringHealth.status,
      timestamp: new Date().toISOString(),
      uptime: uptime,
      system: {
        ...systemStatus,
        database: databaseHealth
      },
      monitoring: monitoringHealth,
      resources: {
        memory: {
          used: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
          total: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
          external: Math.round(memoryUsage.external / 1024 / 1024), // MB
        },
        uptime: {
          seconds: Math.floor(uptime),
          human: formatUptime(uptime)
        }
      },
      version: process.env.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    };
    
    // 記錄健康檢查
    monitoring.logApiRequest('GET', '/api/monitoring/health', 200, Date.now());
    
    // 根據整體狀態設置 HTTP 狀態碼
    const httpStatus = healthData.status === 'healthy' ? 200 : 
                      healthData.status === 'degraded' ? 200 : 503;
    
    return NextResponse.json(healthData, { status: httpStatus });
    
  } catch (error) {
    monitoring.logError(error as Error, { 
      component: 'health-check',
      endpoint: '/api/monitoring/health'
    });
    
    return NextResponse.json({
      status: 'unhealthy',
      error: 'Health check failed',
      timestamp: new Date().toISOString()
    }, { status: 503 });
  }
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0) parts.push(`${secs}s`);
  
  return parts.join(' ') || '0s';
}