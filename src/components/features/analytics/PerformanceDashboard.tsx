'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { 
  usePerformanceMonitoring, 
  usePagePerformance, 
  useResourcePerformance, 
  useMemoryUsage,
  usePerformanceAlerts,
  useWebVitals 
} from '@/hooks/usePerformance';
import { 
  Activity, 
  Clock, 
  Zap, 
  AlertTriangle, 
  TrendingUp, 
  Monitor,
  HardDrive,
  Wifi,
  RefreshCw
} from 'lucide-react';

interface PerformanceMetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  status: 'good' | 'warning' | 'poor';
  icon: React.ReactNode;
  description?: string;
}

function PerformanceMetricCard({ 
  title, 
  value, 
  unit = '', 
  status, 
  icon, 
  description 
}: PerformanceMetricCardProps) {
  const statusColors = {
    good: 'text-green-600 bg-green-50 border-green-200',
    warning: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    poor: 'text-red-600 bg-red-50 border-red-200',
  };

  const statusBadgeColors = {
    good: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    poor: 'bg-red-100 text-red-800',
  };

  return (
    <Card className={`${statusColors[status]} border-2`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="flex items-center space-x-2">
          {icon}
          <Badge className={statusBadgeColors[status]}>
            {status.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {typeof value === 'number' ? value.toFixed(0) : value}
          <span className="text-sm font-normal ml-1">{unit}</span>
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

function getPerformanceStatus(value: number, thresholds: { good: number; warning: number }): 'good' | 'warning' | 'poor' {
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.warning) return 'warning';
  return 'poor';
}

export function PerformanceDashboard() {
  const { metrics, getAverageMetric } = usePerformanceMonitoring();
  const pageMetrics = usePagePerformance();
  const resourceMetrics = useResourcePerformance();
  const memoryUsage = useMemoryUsage();
  const alerts = usePerformanceAlerts();
  const webVitals = useWebVitals();
  
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Trigger a refresh of performance data
    window.location.reload();
  };

  // Calculate performance scores
  const fcpStatus = getPerformanceStatus(webVitals.fcp, { good: 1800, warning: 3000 });
  const ttfbStatus = getPerformanceStatus(webVitals.ttfb, { good: 600, warning: 1000 });
  const loadTimeStatus = getPerformanceStatus(pageMetrics.loadTime, { good: 2000, warning: 4000 });
  const memoryStatus = getPerformanceStatus(memoryUsage.percentage, { good: 50, warning: 75 });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Performance Dashboard</h2>
          <p className="text-muted-foreground">
            Real-time performance monitoring and optimization insights
          </p>
        </div>
        <Button 
          onClick={handleRefresh} 
          disabled={isRefreshing}
          variant="outline"
          size="sm"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Performance Alerts */}
      {alerts.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Performance Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1">
              {alerts.map((alert, index) => (
                <li key={index} className="text-red-700 text-sm">
                  • {alert}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Core Web Vitals */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Core Web Vitals</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <PerformanceMetricCard
            title="First Contentful Paint"
            value={webVitals.fcp}
            unit="ms"
            status={fcpStatus}
            icon={<Zap className="h-4 w-4" />}
            description="Time to first content render"
          />
          <PerformanceMetricCard
            title="Time to First Byte"
            value={webVitals.ttfb}
            unit="ms"
            status={ttfbStatus}
            icon={<Wifi className="h-4 w-4" />}
            description="Server response time"
          />
          <PerformanceMetricCard
            title="Page Load Time"
            value={pageMetrics.loadTime}
            unit="ms"
            status={loadTimeStatus}
            icon={<Clock className="h-4 w-4" />}
            description="Complete page load"
          />
          <PerformanceMetricCard
            title="Memory Usage"
            value={memoryUsage.percentage}
            unit="%"
            status={memoryStatus}
            icon={<HardDrive className="h-4 w-4" />}
            description="JavaScript heap usage"
          />
        </div>
      </div>

      {/* Resource Performance */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Resource Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Total Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{resourceMetrics.totalResources}</div>
              <p className="text-xs text-muted-foreground">
                Average load: {resourceMetrics.averageLoadTime.toFixed(0)}ms
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Slow Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {resourceMetrics.slowResources}
              </div>
              <p className="text-xs text-muted-foreground">
                Resources taking &gt;1s to load
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Total Size</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(resourceMetrics.totalSize / 1024 / 1024).toFixed(1)}
                <span className="text-sm font-normal ml-1">MB</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {resourceMetrics.largeResources} large resources (&gt;1MB)
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Memory Details */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Memory Usage Details</h3>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Used Memory</span>
                <span className="text-sm">
                  {(memoryUsage.used / 1024 / 1024).toFixed(1)} MB
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    memoryUsage.percentage > 75 ? 'bg-red-500' :
                    memoryUsage.percentage > 50 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(memoryUsage.percentage, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0 MB</span>
                <span>{(memoryUsage.limit / 1024 / 1024).toFixed(0)} MB</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics History */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Recent Performance Metrics</h3>
        <Card>
          <CardContent className="pt-6">
            {metrics.length > 0 ? (
              <div className="space-y-2">
                {metrics.slice(-10).reverse().map((metric, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b last:border-b-0">
                    <div className="flex items-center space-x-2">
                      <Activity className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{metric.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {metric.value.toFixed(0)}ms
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(metric.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <Monitor className="h-8 w-8 mx-auto mb-2" />
                <p>No performance metrics collected yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Performance Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Performance Optimization Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">•</span>
              Images are automatically optimized with Next.js Image component
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">•</span>
              Code splitting is enabled for better bundle management
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">•</span>
              Lazy loading is implemented for non-critical components
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              Consider preloading critical resources for better performance
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              Monitor Core Web Vitals regularly for user experience optimization
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}