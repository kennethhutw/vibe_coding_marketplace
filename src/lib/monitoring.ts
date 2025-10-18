/**
 * 監控和日誌系統
 */

import { config } from './config';

export interface LogLevel {
  ERROR: 'error';
  WARN: 'warn';
  INFO: 'info';
  DEBUG: 'debug';
}

export interface LogEntry {
  timestamp: string;
  level: keyof LogLevel;
  message: string;
  context?: any;
  userId?: string;
  requestId?: string;
  ip?: string;
  userAgent?: string;
}

export interface MetricData {
  name: string;
  value: number;
  unit: string;
  timestamp: string;
  tags?: Record<string, string>;
}

export interface PerformanceMetric {
  name: string;
  duration: number;
  timestamp: string;
  metadata?: any;
}

export interface ErrorReport {
  error: Error;
  context?: any;
  userId?: string;
  requestId?: string;
  timestamp: string;
  stack?: string;
}

class MonitoringService {
  private static instance: MonitoringService;
  private logs: LogEntry[] = [];
  private metrics: MetricData[] = [];
  private errors: ErrorReport[] = [];

  private constructor() {}

  static getInstance(): MonitoringService {
    if (!MonitoringService.instance) {
      MonitoringService.instance = new MonitoringService();
    }
    return MonitoringService.instance;
  }

  /**
   * 記錄日誌
   */
  log(level: keyof LogLevel, message: string, context?: any, metadata?: {
    userId?: string;
    requestId?: string;
    ip?: string;
    userAgent?: string;
  }): void {
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      ...metadata
    };

    this.logs.push(logEntry);

    // 控制台輸出
    this.consoleLog(logEntry);

    // 發送到外部服務（如果配置了）
    this.sendToExternalService(logEntry);

    // 清理舊日誌（保留最近1000條）
    if (this.logs.length > 1000) {
      this.logs = this.logs.slice(-1000);
    }
  }

  /**
   * 記錄錯誤
   */
  logError(error: Error, context?: any, metadata?: {
    userId?: string;
    requestId?: string;
  }): void {
    const errorReport: ErrorReport = {
      error,
      context,
      timestamp: new Date().toISOString(),
      stack: error.stack,
      ...metadata
    };

    this.errors.push(errorReport);

    // 記錄到日誌
    this.log('ERROR', error.message, {
      ...context,
      stack: error.stack
    }, metadata);

    // 發送到錯誤監控服務
    this.sendErrorToMonitoring(errorReport);

    // 清理舊錯誤記錄
    if (this.errors.length > 500) {
      this.errors = this.errors.slice(-500);
    }
  }

  /**
   * 記錄性能指標
   */
  recordMetric(name: string, value: number, unit: string = 'count', tags?: Record<string, string>): void {
    const metric: MetricData = {
      name,
      value,
      unit,
      timestamp: new Date().toISOString(),
      tags
    };

    this.metrics.push(metric);

    // 發送到監控服務
    this.sendMetricToMonitoring(metric);

    // 清理舊指標
    if (this.metrics.length > 2000) {
      this.metrics = this.metrics.slice(-2000);
    }
  }

  /**
   * 記錄性能測量
   */
  recordPerformance(name: string, startTime: number, metadata?: any): void {
    const duration = Date.now() - startTime;
    
    const performanceMetric: PerformanceMetric = {
      name,
      duration,
      timestamp: new Date().toISOString(),
      metadata
    };

    this.recordMetric(`performance.${name}`, duration, 'ms', {
      operation: name,
      ...metadata
    });

    this.log('INFO', `Performance: ${name} completed in ${duration}ms`, performanceMetric);
  }

  /**
   * 創建性能計時器
   */
  startTimer(name: string): () => void {
    const startTime = Date.now();
    
    return (metadata?: any) => {
      this.recordPerformance(name, startTime, metadata);
    };
  }

  /**
   * 記錄 API 請求
   */
  logApiRequest(method: string, path: string, statusCode: number, duration: number, metadata?: {
    userId?: string;
    requestId?: string;
    ip?: string;
    userAgent?: string;
  }): void {
    this.log('INFO', `API ${method} ${path} - ${statusCode} (${duration}ms)`, {
      method,
      path,
      statusCode,
      duration
    }, metadata);

    this.recordMetric('api.request', 1, 'count', {
      method,
      path,
      status: statusCode.toString()
    });

    this.recordMetric('api.duration', duration, 'ms', {
      method,
      path
    });
  }

  /**
   * 記錄用戶活動
   */
  logUserActivity(userId: string, action: string, details?: any): void {
    this.log('INFO', `User activity: ${action}`, {
      userId,
      action,
      details
    }, { userId });

    this.recordMetric('user.activity', 1, 'count', {
      action,
      userId
    });
  }

  /**
   * 記錄業務指標
   */
  logBusinessMetric(metric: string, value: number, metadata?: any): void {
    this.recordMetric(`business.${metric}`, value, 'count', metadata);
    
    this.log('INFO', `Business metric: ${metric} = ${value}`, {
      metric,
      value,
      metadata
    });
  }

  /**
   * 獲取系統健康狀態
   */
  getHealthStatus(): {
    status: 'healthy' | 'degraded' | 'unhealthy';
    checks: Record<string, boolean>;
    metrics: {
      errorRate: number;
      avgResponseTime: number;
      requestCount: number;
    };
    timestamp: string;
  } {
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;

    // 計算過去一小時的錯誤率
    const recentErrors = this.errors.filter(e => 
      new Date(e.timestamp).getTime() > oneHourAgo
    );
    const recentLogs = this.logs.filter(l => 
      new Date(l.timestamp).getTime() > oneHourAgo
    );
    
    const errorRate = recentLogs.length > 0 ? recentErrors.length / recentLogs.length : 0;

    // 計算平均響應時間
    const recentApiMetrics = this.metrics.filter(m => 
      m.name === 'api.duration' && 
      new Date(m.timestamp).getTime() > oneHourAgo
    );
    
    const avgResponseTime = recentApiMetrics.length > 0 
      ? recentApiMetrics.reduce((sum, m) => sum + m.value, 0) / recentApiMetrics.length
      : 0;

    // 計算請求數量
    const requestCount = this.metrics.filter(m => 
      m.name === 'api.request' && 
      new Date(m.timestamp).getTime() > oneHourAgo
    ).length;

    // 健康檢查
    const checks = {
      lowErrorRate: errorRate < 0.05, // 錯誤率低於5%
      acceptableResponseTime: avgResponseTime < 1000, // 響應時間低於1秒
      systemResponsive: requestCount > 0 || Date.now() - now < 5 * 60 * 1000 // 有請求或系統剛啟動
    };

    const healthyChecks = Object.values(checks).filter(Boolean).length;
    const totalChecks = Object.values(checks).length;

    let status: 'healthy' | 'degraded' | 'unhealthy';
    if (healthyChecks === totalChecks) {
      status = 'healthy';
    } else if (healthyChecks >= totalChecks * 0.7) {
      status = 'degraded';
    } else {
      status = 'unhealthy';
    }

    return {
      status,
      checks,
      metrics: {
        errorRate,
        avgResponseTime,
        requestCount
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 獲取日誌
   */
  getLogs(limit: number = 100, level?: keyof LogLevel): LogEntry[] {
    let filteredLogs = this.logs;
    
    if (level) {
      filteredLogs = this.logs.filter(log => log.level === level);
    }
    
    return filteredLogs.slice(-limit);
  }

  /**
   * 獲取指標
   */
  getMetrics(name?: string, limit: number = 100): MetricData[] {
    let filteredMetrics = this.metrics;
    
    if (name) {
      filteredMetrics = this.metrics.filter(metric => metric.name === name);
    }
    
    return filteredMetrics.slice(-limit);
  }

  private consoleLog(logEntry: LogEntry): void {
    const { timestamp, level, message, context } = logEntry;
    const logMessage = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    
    switch (level) {
      case 'ERROR':
        console.error(logMessage, context);
        break;
      case 'WARN':
        console.warn(logMessage, context);
        break;
      case 'INFO':
        console.info(logMessage, context);
        break;
      case 'DEBUG':
        console.debug(logMessage, context);
        break;
    }
  }

  private sendToExternalService(logEntry: LogEntry): void {
    // 這裡可以整合外部日誌服務，如 Winston, Pino, 或雲端服務
    if (config.isProduction()) {
      // 發送到外部日誌服務
      // 例如：winston.log(logEntry);
    }
  }

  private sendErrorToMonitoring(errorReport: ErrorReport): void {
    // 這裡可以整合錯誤監控服務，如 Sentry
    if (config.isProduction() && config.get('monitoring').sentry) {
      // 發送到 Sentry
      // Sentry.captureException(errorReport.error, {
      //   extra: errorReport.context,
      //   user: { id: errorReport.userId }
      // });
    }
  }

  private sendMetricToMonitoring(metric: MetricData): void {
    // 這裡可以整合指標監控服務，如 DataDog, New Relic
    if (config.isProduction()) {
      // 發送到監控服務
      // datadog.increment(metric.name, metric.value, metric.tags);
    }
  }
}

// 導出單例實例
export const monitoring = MonitoringService.getInstance();

// 便利函數
export const logger = {
  error: (message: string, context?: any, metadata?: any) => 
    monitoring.log('ERROR', message, context, metadata),
  warn: (message: string, context?: any, metadata?: any) => 
    monitoring.log('WARN', message, context, metadata),
  info: (message: string, context?: any, metadata?: any) => 
    monitoring.log('INFO', message, context, metadata),
  debug: (message: string, context?: any, metadata?: any) => 
    monitoring.log('DEBUG', message, context, metadata)
};

export default monitoring;