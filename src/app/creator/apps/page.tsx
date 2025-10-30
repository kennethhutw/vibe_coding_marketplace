'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { MainLayout } from '@/components/layout/MainLayout';
import { Plus, Search, Filter, Eye, Edit, Trash2 } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { useUserApps } from '@/hooks/useUserApps'
import { FilterState } from '@/types'
import { useToastHelpers } from '@/hooks/useToastHelpers';

const CreatorApps = () => {
  const { data: session, status } = useSession();
  const { apps: Apps, deleteApp, refetch } = useUserApps()
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const { showSuccess, showError } = useToastHelpers();

  const openDeleteModal = (editItem: any) => {
    try {
      setIsModalOpen(true);
      setEditItem(editItem);
    } catch (error) {
      console.error('Error fetching app:', error);

    } finally {

    }
  };

  const confirmDeleteApp = async () => {
    try {
      console.log("Apps editItem =========", editItem);
      const result = await deleteApp(editItem._id);
      console.log("Apps result =========", result);
      if (result) {
        setIsModalOpen(false);
        refetch();
        showSuccess(`${editItem.title} 已刪除！`);
        setEditItem(null);
      } else {
        showError('刪除失敗');
      }
    } catch (error) {
      console.error('Error fetching app:', error);
      showError('刪除失敗');
    } finally {

    }
  };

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



  console.log("Apps =========", Apps);

  // Mock data - 在實際應用中這些數據會從 API 獲取
  const apps = [
    {
      id: '1',
      title: 'Task Manager Pro',
      description: '專業的任務管理工具',
      status: 'published',
      downloads: 1234,
      revenue: 2340,
      rating: 4.8,
      createdAt: '2024-01-15'
    },
    {
      id: '2',
      title: 'Code Snippet Organizer',
      description: '程式碼片段整理工具',
      status: 'draft',
      downloads: 0,
      revenue: 0,
      rating: 0,
      createdAt: '2024-02-01'
    },
    {
      id: '3',
      title: 'API Testing Tool',
      description: 'API 測試和調試工具',
      status: 'published',
      downloads: 567,
      revenue: 890,
      rating: 4.5,
      createdAt: '2024-01-20'
    }
  ];

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">我的應用程式</h1>
              <p className="text-gray-600 mt-2">管理您發布的所有應用程式</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" asChild>
                <Link href="/creator/apps/quick-create">
                  <Plus className="w-4 h-4 mr-2" />
                  快速創建
                </Link>
              </Button>
              <Button asChild>
                <Link href="/creator/apps/new">
                  <Plus className="w-4 h-4 mr-2" />
                  詳細創建
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜尋應用程式..."
                  className="h-10 w-full rounded-md border border-gray-300 bg-white pl-10 pr-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                <option value="all">所有狀態</option>
                <option value="published">已發布</option>
                <option value="draft">草稿</option>
                <option value="pending">審核中</option>
              </select>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                篩選
              </Button>
            </div>
          </div>
        </div>

        {/* Apps List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6">
            <div className="space-y-4">
              {Apps.map((app) => (
                <div key={app._id.toString()} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-lg">
                          {app.title.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{app.title}</h3>
                        <p className="text-sm text-gray-600">{app.description}</p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${app.status === 'published'
                            ? 'bg-green-100 text-green-800'
                            : app.status === 'draft'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-blue-100 text-blue-800'
                            }`}>
                            {app.status === 'published' ? '已發布' : app.status === 'draft' ? '草稿' : '審核中'}
                          </span>
                          <span className="text-xs text-gray-500">
                            創建於 {new Date(app.createdAt).toLocaleDateString('zh-TW')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6">
                    {/* Stats */}
                    <div className="hidden sm:flex items-center space-x-4 text-sm text-gray-600">
                      <div className="text-center">
                        <div className="font-medium text-gray-900">{app.stats.downloads}</div>
                        <div className="text-xs">下載</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium text-gray-900">${app.stats?.revenue ? app.stats?.revenue : 0}</div>
                        <div className="text-xs">收入</div>
                      </div>
                      {app.stats.rating > 0 && (
                        <div className="text-center">
                          <div className="font-medium text-gray-900">{app.stats.rating}</div>
                          <div className="text-xs">評分</div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/apps/${app._id}`}>
                          <Eye className="w-4 h-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/creator/apps/${app._id}/edit`}>
                          <Edit className="w-4 h-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="sm"
                        onClick={() => openDeleteModal(app)}
                        className="text-red-600 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                </div>))}

              {Apps.length === 0 && (
                <div className="text-center py-12">
                  <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Plus className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">還沒有應用程式</h3>
                  <p className="text-gray-600 mb-4">開始創建您的第一個應用程式</p>
                  <div className="flex items-center space-x-3">
                    <Button variant="outline" asChild>
                      <Link href="/creator/apps/quick-create">
                        <Plus className="w-4 h-4 mr-2" />
                        快速創建
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link href="/creator/apps/new">
                        <Plus className="w-4 h-4 mr-2" />
                        詳細創建
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="確認刪除"
          description=""
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              你確定要刪除此紀錄嗎？- {editItem?.title}
            </p>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                取消
              </Button>
              <Button
                variant="destructive"
                onClick={() => confirmDeleteApp()}>
                確認
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </MainLayout>
  );
};

export default CreatorApps;