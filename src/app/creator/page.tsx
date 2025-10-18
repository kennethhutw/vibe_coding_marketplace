'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { MainLayout } from '@/components/layout/MainLayout';
import { 
  BarChart3, 
  Package, 
  DollarSign, 
  Users, 
  TrendingUp,
  Plus,
  Eye,
  Download,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

const CreatorDashboard = () => {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session?.user) {
    redirect('/signin');
  }

  if (session.user.role !== 'creator' && session.user.role !== 'admin') {
    redirect('/dashboard');
  }

  // Mock data - 在實際應用中這些數據會從 API 獲取
  const stats = {
    totalApps: 12,
    totalRevenue: 15420,
    totalDownloads: 8934,
    avgRating: 4.6
  };

  const recentApps = [
    {
      id: '1',
      title: 'Task Manager Pro',
      status: 'published',
      downloads: 1234,
      revenue: 2340,
      rating: 4.8
    },
    {
      id: '2',
      title: 'Code Snippet Organizer',
      status: 'draft',
      downloads: 0,
      revenue: 0,
      rating: 0
    },
    {
      id: '3',
      title: 'API Testing Tool',
      status: 'published',
      downloads: 567,
      revenue: 890,
      rating: 4.5
    }
  ];

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">創作者中心</h1>
              <p className="text-gray-600 mt-2">管理您的應用程式和追蹤表現</p>
            </div>
            <Button asChild>
              <Link href="/creator/apps/new">
                <Plus className="w-4 h-4 mr-2" />
                新增應用程式
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">總應用程式</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalApps}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">總收入</p>
                <p className="text-2xl font-bold text-gray-900">${stats.totalRevenue.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">總下載量</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalDownloads.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Download className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">平均評分</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgRating}</p>
              </div>
              <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Star className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">最近的應用程式</h2>
                <Link href="/creator/apps" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  查看全部
                </Link>
              </div>
              <div className="space-y-4">
                {recentApps.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{app.title}</h3>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          app.status === 'published' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {app.status === 'published' ? '已發布' : '草稿'}
                        </span>
                        <span className="text-sm text-gray-500 flex items-center">
                          <Download className="w-3 h-3 mr-1" />
                          {app.downloads}
                        </span>
                        <span className="text-sm text-gray-500 flex items-center">
                          <DollarSign className="w-3 h-3 mr-1" />
                          ${app.revenue}
                        </span>
                        {app.rating > 0 && (
                          <span className="text-sm text-gray-500 flex items-center">
                            <Star className="w-3 h-3 mr-1" />
                            {app.rating}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/creator/apps/${app.id}`}>
                          <Eye className="w-4 h-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Quick Actions Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/creator/apps/new">
                    <Plus className="w-4 h-4 mr-2" />
                    新增應用程式
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/creator/analytics">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    查看分析
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/creator/earnings">
                    <DollarSign className="w-4 h-4 mr-2" />
                    收入報告
                  </Link>
                </Button>
              </div>
            </div>

            {/* Performance Card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">本月表現</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">新下載</span>
                  <span className="text-sm font-medium text-green-600">+234</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">收入增長</span>
                  <span className="text-sm font-medium text-green-600">+12.5%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">新評論</span>
                  <span className="text-sm font-medium text-blue-600">+18</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default CreatorDashboard;