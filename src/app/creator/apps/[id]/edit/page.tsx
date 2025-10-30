'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { FileUpload } from '@/components/common/FileUpload';
import { ArrowLeft, Save, Eye, Sparkles, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToastHelpers } from '@/hooks/useToastHelpers';
import { useParams } from 'next/navigation';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Modal,
  Form,
  FormField,
  FormLabel,
  FormInput,
  FormTextarea,
  FormSelect,
  FormError
} from '@/components/ui';
import { boolean } from 'zod';

interface AppEditPageProps {
  params: {
    id: string;
  };
}

const AppEditPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showSuccess, showError } = useToastHelpers();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [app, setApp] = useState<any>(null);

  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [newTag, setNewTag] = useState<string>("");
  /*   features */
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false);
  const [newFeature, setNewFeature] = useState<string>("");

  const params = useParams();
  const appId = params.id;

  const categories = [
    '生產力工具',
    '開發工具',
    '設計工具',
    '商業應用',
    '教育學習',
    '娛樂遊戲',
    '社交網路',
    '健康醫療',
    '金融理財',
    '其他'
  ];

  useEffect(() => {
    if (status === 'authenticated') {
      fetchApp();
    }
  }, [status, appId]);

  const fetchApp = async () => {
    try {
      const response = await fetch(`/api/apps/${appId}`);
      if (response.ok) {
        const data = await response.json();
        console.log("data ==========", data);
        setApp(data.data.app);
      } else {
        showError('應用程式不存在或無權限訪問');
        router.push('/creator/apps');
      }
    } catch (error) {
      console.error('Error fetching app:', error);
      showError('載入應用程式失敗');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setApp((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBooleanInputChange = (field: string, value: any) => {
    console.log("handleBooleanInputChange value ==============", value)
    app.isAuctionable = Boolean(value);
    console.log("handleBooleanInputChange before ==============", app)
    setApp(app);

    console.log("handleBooleanInputChange after ==============", app)
  };

  const handleNestedInputChange = (parent: string, field: string, value: any) => {
    setApp((prev: any) => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const addArrayItem = (field: string, item: string) => {
    if (item.trim() && !app[field]?.includes(item.trim())) {
      setApp((prev: any) => ({
        ...prev,
        [field]: [...(prev[field] || []), item.trim()]
      }));
    }
  };

  const removeArrayItem = (field: string, index: number) => {
    setApp((prev: any) => ({
      ...prev,
      [field]: prev[field].filter((_: any, i: number) => i !== index)
    }));
  };

  const generateAIContent = async (contentType: string) => {
    if (!app?.title) {
      showError('請先輸入應用程式名稱');
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch('/api/ai/generate-app-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName: app.title,
          category: app.category,
          contentType
        })
      });

      if (response.ok) {
        const data = await response.json();

        if (contentType === 'features' || contentType === 'tags') {
          handleInputChange(contentType, data.content);
        } else {
          handleInputChange(contentType, data.content);
        }

        showSuccess(`AI ${contentType} 生成完成！`);
      } else {
        throw new Error('生成失敗');
      }
    } catch (error) {
      console.error('AI generation error:', error);
      showError('AI 內容生成失敗');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveNewTag = () => {

    addArrayItem('tags', newTag);
    setNewTag('')
    setIsTagModalOpen(false)

    console.log("save after new tag =======", app)
  }

  const handleSaveNewFeature = () => {

    addArrayItem('features', newFeature);
    setNewFeature('')
    setIsFeatureModalOpen(false)

    console.log("save after new feature =======", app)
  }

  const handleSave = async () => {
    if (!app?.title?.trim()) {
      showError('應用程式名稱不能為空');
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/apps/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(app),
      });

      if (response.ok) {
        showSuccess('應用程式已保存');
      } else {
        const error = await response.json();
        throw new Error(error.message || '保存失敗');
      }
    } catch (error) {
      console.error('Save error:', error);
      showError(error instanceof Error ? error.message : '保存失敗');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    // 檢查必填欄位
    const requiredFields = ['title', 'description', 'longDescription', 'category'];
    const missingFields = requiredFields.filter(field => !app[field]?.trim());

    if (missingFields.length > 0) {
      showError(`請完善以下必填欄位：${missingFields.join(', ')}`);
      return;
    }

    if (!app.media?.logo) {
      showError('請上傳應用程式 Logo');
      return;
    }

    if (!app.features?.length) {
      showError('請至少添加一個功能特色');
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/apps/${params.id}/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        showSuccess('應用程式已發布！');
         router.push(`/apps/${params.id}`);
      } else {
        const error = await response.json();
        console.log("error =======================", error)
        throw new Error(error.message || '發布失敗');
      }
    } catch (error) {
      console.error('Publish error:', error);
      showError(error instanceof Error ? error.message : '發布失敗');
    } finally {
      setIsSaving(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session?.user) {
    redirect('/signin');
  }

  if (!app) {
    return null;
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/creator/apps">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  返回
                </Link>
              </Button>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                variant="outline"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    保存中...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    保存草稿
                  </>
                )}
              </Button>

              <Button
                onClick={handlePublish}
                disabled={isSaving}
              >
                <Eye className="w-4 h-4 mr-2" />
                發布應用程式
              </Button>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900">編輯應用程式</h1>
          <p className="text-gray-600 mt-2">完善您的應用程式資訊</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">基本資訊</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    應用程式名稱 *
                  </label>
                  <input
                    type="text"
                    value={app.title || ''}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    placeholder="輸入應用程式名稱"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      簡短描述 *
                    </label>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateAIContent('description')}
                      disabled={isGenerating}
                    >
                      <Sparkles className="w-3 h-3 mr-1" />
                      AI 生成
                    </Button>
                  </div>
                  <textarea
                    rows={3}
                    value={app.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    placeholder="簡短描述您的應用程式功能"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      詳細描述 *
                    </label>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateAIContent('longDescription')}
                      disabled={isGenerating}
                    >
                      <Sparkles className="w-3 h-3 mr-1" />
                      AI 生成
                    </Button>
                  </div>
                  <textarea
                    rows={8}
                    value={app.longDescription || ''}
                    onChange={(e) => handleInputChange('longDescription', e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    placeholder="詳細描述您的應用程式功能、特色和使用方式"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    分類 *
                  </label>
                  <select
                    value={app.category || ''}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <option value="">選擇分類</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Logo Upload */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">應用程式 Logo</h2>

              <FileUpload
                type="app-logo"
                accept="image/*"
                preview={app.media?.logo}
                onUploadSuccess={(url) => {
                  handleNestedInputChange('media', 'logo', url);
                }}
                onRemove={() => {
                  handleNestedInputChange('media', 'logo', null);
                }}
                placeholder="上傳應用程式 Logo"
              />
            </div>

            {/* Features */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">功能特色</h2>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => generateAIContent('features')}
                  disabled={isGenerating}
                >
                  <Sparkles className="w-3 h-3 mr-1" />
                  AI 生成
                </Button>
              </div>

              <div className="space-y-3">
                {app.features?.map((feature: string, index: number) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={feature}
                      onChange={(e) => {
                        const newFeatures = [...app.features];
                        newFeatures[index] = e.target.value;
                        handleInputChange('features', newFeatures);
                      }}
                      className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeArrayItem('features', index)}
                    >
                      刪除
                    </Button>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsFeatureModalOpen(true) /* addArrayItem('features', '新功能') */}
                  className="w-full"
                >
                  添加功能
                </Button>
              </div>
            </div>

            {/* Tags */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">標籤</h2>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => generateAIContent('tags')}
                  disabled={isGenerating}
                >
                  <Sparkles className="w-3 h-3 mr-1" />
                  AI 生成
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {app.tags?.map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeArrayItem('tags', index)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsTagModalOpen(true) /* addArrayItem('tags', '新標籤') */}
                >
                  + 添加標籤
                </Button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">發布狀態</h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">狀態</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${app.status === 'published'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                    }`}>
                    {app.status === 'published' ? '已發布' : '草稿'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">創建時間</span>
                  <span className="text-sm text-gray-900">
                    {new Date(app.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">最後更新</span>
                  <span className="text-sm text-gray-900">
                    {new Date(app.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">定價設定</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    定價模式
                  </label>
                  <select
                    value={app.pricing?.type || 'free'}
                    onChange={(e) => handleNestedInputChange('pricing', 'type', e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <option value="free">免費</option>
                    <option value="paid">付費</option>
                    <option value="freemium">免費增值</option>
                  </select>
                </div>

                {app.pricing?.type !== 'free' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      價格 (USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={app.pricing?.price || 0}
                      onChange={(e) => handleNestedInputChange('pricing', 'price', parseFloat(e.target.value) || 0)}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      placeholder="0.00"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Auction */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">拍賣</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    是否拍賣
                  </label>
                  <select
                    value={app.isAuctionable}
                    onChange={(e) => handleBooleanInputChange('isAuctionable', e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>

                  </select>
                </div>

              </div>
            </div>
          </div>
        </div>

        <Modal
          isOpen={isTagModalOpen}
          onClose={() => setIsTagModalOpen(false)}
          title="新標籤"
          description="新增標籤"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="newTag" className="block text-sm font-medium text-gray-700 mb-1">
                新標籤
              </label>
              <div className="relative">

                <input
                  id="newTag"
                  name="newTag"
                  type="text"
                  required
                  className="w-full pl-2 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter new Tag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}

                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setIsTagModalOpen(false)}
              >
                取消
              </Button>
              <Button onClick={() => handleSaveNewTag()}>
                確認
              </Button>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={isFeatureModalOpen}
          onClose={() => setIsFeatureModalOpen(false)}
          title="新功能"
          description="新功能"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="newFeature" className="block text-sm font-medium text-gray-700 mb-1">
                新功能
              </label>
              <div className="relative">

                <input
                  id="newFeature"
                  name="newFeature"
                  type="text"
                  required
                  className="w-full pl-2 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter new feature"
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}

                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setIsFeatureModalOpen(false)}
              >
                取消
              </Button>
              <Button onClick={() => handleSaveNewFeature()}>
                確認
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </MainLayout>
  );
};

export default AppEditPage;