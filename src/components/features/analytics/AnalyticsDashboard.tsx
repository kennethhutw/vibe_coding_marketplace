'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Download, 
  Eye, 
  Calendar,
  RefreshCw,
  FileText
} from 'lucide-react';
import { StatsCard } from './StatsCard';
import { ChartContainer } from './ChartContainer';
import { DateRangePicker } from './DateRangePicker';
import { ReportGenerator } from './ReportGenerator';

interface AnalyticsData {
  appUsage: {
    totalViews: number;
    totalDownloads: number;
    topApps: Array<{
      app: any;
      views: number;
      downloads: number;
    }>;
    trends: Array<{
      date: string;
      views: number;
      downloads: number;
    }>;
  };
  creatorActivity: {
    totalCreators: number;
    activeCreators: number;
    topCreators: Array<{
      creator: any;
      appsCount: number;
      totalViews: number;
      totalEarnings: number;
      rating: number;
    }>;
    activityTrends: Array<{
      date: string;
      activeCreators: number;
      newApps: number;
    }>;
  };
  communityEngagement: {
    totalUsers: number;
    activeUsers: number;
    newRegistrations: number;
    engagementRate: number;
    trends: Array<{
      date: string;
      activeUsers: number;
      newRegistrations: number;
      totalBids: number;
      totalInvestments: number;
    }>;
  };
}

interface AnalyticsDashboardProps {
  userRole: 'admin' | 'creator';
  userId?: string;
}

export function AnalyticsDashboard({ userRole, userId }: AnalyticsDashboardProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date()
  });
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        startDate: dateRange.start.toISOString(),
        endDate: dateRange.end.toISOString(),
        type: userRole === 'creator' ? 'creator' : 'overview'
      });

      if (userRole === 'creator' && userId) {
        params.append('creatorId', userId);
      }

      const response = await fetch(`/api/analytics?${params}`);
      const result = await response.json();

      if (result.success) {
        setData(result.data);
      } else {
        console.error('Failed to fetch analytics data:', result.error);
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchAnalyticsData();
  };

  const handleDateRangeChange = (start: Date, end: Date) => {
    setDateRange({ start, end });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">載入分析數據中...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">無法載入分析數據</p>
        <Button onClick={handleRefresh} className="mt-4">
          重新載入
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 頁面標題和控制項 */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {userRole === 'admin' ? '平台分析儀表板' : '創作者分析儀表板'}
          </h1>
          <p className="text-gray-600 mt-1">
            查看詳細的數據分析和統計資訊
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <DateRangePicker
            startDate={dateRange.start}
            endDate={dateRange.end}
            onChange={handleDateRangeChange}
          />
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            刷新
          </Button>
        </div>
      </div>

      {/* 標籤導航 */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: '總覽', icon: BarChart3 },
            { id: 'apps', label: '應用程式', icon: Eye },
            { id: 'creators', label: '創作者', icon: Users },
            { id: 'community', label: '社區', icon: TrendingUp },
            ...(userRole === 'admin' ? [{ id: 'reports', label: '報告', icon: FileText }] : [])
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* 內容區域 */}
      {activeTab === 'overview' && (
        <OverviewTab data={data} userRole={userRole} />
      )}
      
      {activeTab === 'apps' && (
        <AppsTab data={data.appUsage} />
      )}
      
      {activeTab === 'creators' && userRole === 'admin' && (
        <CreatorsTab data={data.creatorActivity} />
      )}
      
      {activeTab === 'community' && (
        <CommunityTab data={data.communityEngagement} />
      )}
      
      {activeTab === 'reports' && userRole === 'admin' && (
        <ReportsTab />
      )}
    </div>
  );
}

function OverviewTab({ data, userRole }: { data: AnalyticsData; userRole: string }) {
  return (
    <div className="space-y-6">
      {/* 關鍵指標卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="總瀏覽量"
          value={data.appUsage.totalViews.toLocaleString()}
          icon={<Eye className="w-5 h-5" />}
          trend={calculateTrend(data.appUsage.trends, 'views')}
          color="blue"
        />
        <StatsCard
          title="總下載量"
          value={data.appUsage.totalDownloads.toLocaleString()}
          icon={<Download className="w-5 h-5" />}
          trend={calculateTrend(data.appUsage.trends, 'downloads')}
          color="green"
        />
        <StatsCard
          title="活躍用戶"
          value={data.communityEngagement.activeUsers.toLocaleString()}
          icon={<Users className="w-5 h-5" />}
          trend={calculateTrend(data.communityEngagement.trends, 'activeUsers')}
          color="purple"
        />
        <StatsCard
          title="參與度"
          value={`${data.communityEngagement.engagementRate.toFixed(1)}%`}
          icon={<TrendingUp className="w-5 h-5" />}
          trend={0}
          color="orange"
        />
      </div>

      {/* 趨勢圖表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer
          title="應用程式瀏覽和下載趨勢"
          type="line"
          data={data.appUsage.trends}
          xKey="date"
          yKeys={['views', 'downloads']}
          colors={['#3B82F6', '#10B981']}
        />
        
        <ChartContainer
          title="社區參與度趨勢"
          type="area"
          data={data.communityEngagement.trends}
          xKey="date"
          yKeys={['activeUsers', 'newRegistrations']}
          colors={['#8B5CF6', '#F59E0B']}
        />
      </div>

      {/* 熱門內容 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopAppsCard apps={data.appUsage.topApps} />
        {userRole === 'admin' && (
          <TopCreatorsCard creators={data.creatorActivity.topCreators} />
        )}
      </div>
    </div>
  );
}

function AppsTab({ data }: { data: AnalyticsData['appUsage'] }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ChartContainer
            title="應用程式表現趨勢"
            type="line"
            data={data.trends}
            xKey="date"
            yKeys={['views', 'downloads']}
            colors={['#3B82F6', '#10B981']}
          />
        </div>
        
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">轉換率分析</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm">
                <span>總瀏覽量</span>
                <span>{data.totalViews.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm">
                <span>總下載量</span>
                <span>{data.totalDownloads.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ 
                    width: `${data.totalViews > 0 ? (data.totalDownloads / data.totalViews) * 100 : 0}%` 
                  }}
                ></div>
              </div>
            </div>
            
            <div className="pt-2 border-t">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {data.totalViews > 0 ? ((data.totalDownloads / data.totalViews) * 100).toFixed(1) : 0}%
                </div>
                <div className="text-sm text-gray-600">轉換率</div>
              </div>
            </div>
          </div>
        </Card>
      </div>
      
      <TopAppsCard apps={data.topApps} showDetails />
    </div>
  );
}

function CreatorsTab({ data }: { data: AnalyticsData['creatorActivity'] }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="總創作者數"
          value={data.totalCreators.toString()}
          icon={<Users className="w-5 h-5" />}
          color="blue"
        />
        <StatsCard
          title="活躍創作者"
          value={data.activeCreators.toString()}
          icon={<TrendingUp className="w-5 h-5" />}
          color="green"
        />
        <StatsCard
          title="活躍率"
          value={`${data.totalCreators > 0 ? ((data.activeCreators / data.totalCreators) * 100).toFixed(1) : 0}%`}
          icon={<BarChart3 className="w-5 h-5" />}
          color="purple"
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer
          title="創作者活躍度趨勢"
          type="line"
          data={data.activityTrends}
          xKey="date"
          yKeys={['activeCreators', 'newApps']}
          colors={['#8B5CF6', '#F59E0B']}
        />
        
        <TopCreatorsCard creators={data.topCreators} showDetails />
      </div>
    </div>
  );
}

function CommunityTab({ data }: { data: AnalyticsData['communityEngagement'] }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="總用戶數"
          value={data.totalUsers.toLocaleString()}
          icon={<Users className="w-5 h-5" />}
          color="blue"
        />
        <StatsCard
          title="活躍用戶"
          value={data.activeUsers.toLocaleString()}
          icon={<TrendingUp className="w-5 h-5" />}
          color="green"
        />
        <StatsCard
          title="新註冊"
          value={data.newRegistrations.toLocaleString()}
          icon={<Users className="w-5 h-5" />}
          color="purple"
        />
        <StatsCard
          title="參與度"
          value={`${data.engagementRate.toFixed(1)}%`}
          icon={<BarChart3 className="w-5 h-5" />}
          color="orange"
        />
      </div>
      
      <ChartContainer
        title="社區參與度詳細趨勢"
        type="line"
        data={data.trends}
        xKey="date"
        yKeys={['activeUsers', 'newRegistrations', 'totalBids', 'totalInvestments']}
        colors={['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B']}
      />
    </div>
  );
}

function ReportsTab() {
  return <ReportGenerator />;
}

function TopAppsCard({ apps, showDetails = false }: { apps: any[]; showDetails?: boolean }) {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">熱門應用程式</h3>
      <div className="space-y-3">
        {apps.slice(0, 5).map((item, index) => (
          <div key={item.app._id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-sm font-semibold text-blue-600">
                  {index + 1}
                </span>
              </div>
              <div>
                <div className="font-medium">{item.app.title}</div>
                {showDetails && (
                  <div className="text-sm text-gray-600">
                    {item.app.creator?.displayName || item.app.creator?.username}
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">{item.views.toLocaleString()}</div>
              <div className="text-sm text-gray-600">瀏覽量</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TopCreatorsCard({ creators, showDetails = false }: { creators: any[]; showDetails?: boolean }) {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">頂級創作者</h3>
      <div className="space-y-3">
        {creators.slice(0, 5).map((item, index) => (
          <div key={item.creator._id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-sm font-semibold text-purple-600">
                  {index + 1}
                </span>
              </div>
              <div>
                <div className="font-medium">
                  {item.creator.displayName || item.creator.username}
                </div>
                {showDetails && (
                  <div className="text-sm text-gray-600">
                    {item.appsCount} 個應用程式
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">{item.totalViews.toLocaleString()}</div>
              <div className="text-sm text-gray-600">總瀏覽量</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function calculateTrend(trends: any[], key: string): number {
  if (trends.length < 2) return 0;
  
  const recent = trends.slice(-7);
  const previous = trends.slice(-14, -7);
  
  if (previous.length === 0) return 0;
  
  const recentAvg = recent.reduce((sum, item) => sum + item[key], 0) / recent.length;
  const previousAvg = previous.reduce((sum, item) => sum + item[key], 0) / previous.length;
  
  if (previousAvg === 0) return 0;
  
  return ((recentAvg - previousAvg) / previousAvg) * 100;
}