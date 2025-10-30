'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, Sparkles, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToastHelpers } from '@/hooks/useToastHelpers';

const QuickCreateApp = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showSuccess, showError } = useToastHelpers();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [appName, setAppName] = useState('');
  const [category, setCategory] = useState('');
  const [generatedContent, setGeneratedContent] = useState({
    description: '',
    longDescription: '',
    features: [] as string[],
    tags: [] as string[]
  });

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

  const generateContent = async () => {
    if (!appName.trim()) {
      showError('請先輸入應用程式名稱');
      return;
    }

    setIsGenerating(true);

    try {
      // 並行生成所有內容
      const [descResponse, longDescResponse, featuresResponse, tagsResponse] = await Promise.all([
        fetch('/api/ai/generate-app-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appName, category, contentType: 'description' })
        }),
        fetch('/api/ai/generate-app-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appName, category, contentType: 'longDescription' })
        }),
        fetch('/api/ai/generate-app-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appName, category, contentType: 'features' })
        }),
        fetch('/api/ai/generate-app-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appName, category, contentType: 'tags' })
        })
      ]);

      const [descData, longDescData, featuresData, tagsData] = await Promise.all([
        descResponse.json(),
        longDescResponse.json(),
        featuresResponse.json(),
        tagsResponse.json()
      ]);

      setGeneratedContent({
        description: descData.content || '',
        longDescription: longDescData.content || '',
        features: featuresData.content || [],
        tags: tagsData.content || []
      });

      showSuccess('AI 內容生成完成！');
    } catch (error) {
      console.error('Content generation error:', error);
      showError('內容生成失敗，請稍後再試');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickCreate = async () => {
    if (!appName.trim()) {
      showError('請輸入應用程式名稱');
      return;
    }

    setIsSubmitting(true);

    try {
      const appData = {
        title: appName.trim(),
        description: generatedContent.description || '',
        longDescription: generatedContent.longDescription || '',
        category: category || '其他',
        tags: generatedContent.tags,
        features: generatedContent.features,
        pricing: {
          type: 'free',
          price: 0,
          currency: 'USD'
        },
        status: 'draft'
      };

      console.log("handleQuickCreate ============", appData);

      const response = await fetch('/api/apps', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appData),
      });

      if (response.ok) {
        const result = await response.json();
        showSuccess('應用程式草稿創建成功！');
        router.push(`/creator/apps/${result.app._id}/edit`);
      } else {
        const error = await response.json();
        throw new Error(error.error?.message || error.message || '創建失敗');
      }
    } catch (error) {
      console.error('Error creating app:', error);
      showError(error instanceof Error ? error.message : '創建應用程式時發生錯誤');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSimpleCreate = async () => {
    if (!appName.trim()) {
      showError('請輸入應用程式名稱');
      return;
    }

    setIsSubmitting(true);

    try {
      const appData = {
        title: appName.trim(),
        category: category || '其他',
        description: '11111111vwrewcwewwe',
        longDescription: '222222222222222222 vwevwewewevwevw sssssssssssssssssssssssss',
        tags: generatedContent.tags || [],
        features: generatedContent.features || [],
        pricing: {
          type: 'free',
          price: 0,
          currency: 'USD'
        },
        status: 'draft'
      };

      const response = await fetch('/api/apps', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appData),
      });

      if (response.ok) {
        const result = await response.json();
        console.log("bbbbb result ============", result);
        showSuccess('應用程式草稿創建成功！');
        router.push(`/creator/apps/${result.data.app._id}/edit`);
      } else {
        const error = await response.json();
        throw new Error(error.error?.message || error.message || '創建失敗');
      }
    } catch (error) {
      console.error('Error creating app:', error);
      showError(error instanceof Error ? error.message : '創建應用程式時發生錯誤');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/creator/apps">
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回
              </Link>
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">快速創建應用程式</h1>
          <p className="text-gray-600 mt-2">只需幾步，快速創建您的應用程式草稿</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          {/* Step 1: Basic Info */}
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Sparkles className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">讓我們開始吧！</h2>
              <p className="text-gray-600">告訴我們您的應用程式名稱，我們會幫您生成其他內容</p>
            </div>

            <div className="max-w-md mx-auto space-y-4">
              <div>
                <label htmlFor="appName" className="block text-sm font-medium text-gray-700 mb-2">
                  應用程式名稱 *
                </label>
                <input
                  type="text"
                  id="appName"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-4 py-3 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  placeholder="例如：TaskMaster Pro"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  分類（可選）
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  disabled={isSubmitting}
                >
                  <option value="">選擇分類</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* AI Content Generation */}
            {appName.trim() && (
              <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    🤖 AI 智能助手
                  </h3>
                  <p className="text-gray-600">
                    讓 AI 幫您生成應用程式的描述、功能特色和標籤
                  </p>
                </div>

                <div className="flex justify-center mb-4">
                  <Button
                    onClick={generateContent}
                    disabled={isGenerating || isSubmitting}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        AI 生成中...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        生成 AI 內容
                      </>
                    )}
                  </Button>
                </div>

                {/* Generated Content Preview */}
                {(generatedContent.description || generatedContent.features.length > 0) && (
                  <div className="mt-6 space-y-4">
                    {generatedContent.description && (
                      <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-medium text-gray-900 mb-2">簡短描述</h4>
                        <p className="text-gray-700 text-sm">{generatedContent.description}</p>
                      </div>
                    )}

                    {generatedContent.features.length > 0 && (
                      <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-medium text-gray-900 mb-2">功能特色</h4>
                        <div className="flex flex-wrap gap-2">
                          {generatedContent.features.map((feature, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {generatedContent.tags.length > 0 && (
                      <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-medium text-gray-900 mb-2">標籤</h4>
                        <div className="flex flex-wrap gap-2">
                          {generatedContent.tags.map((tag, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <Button
                onClick={handleSimpleCreate}
                variant="outline"
                disabled={!appName.trim() || isSubmitting}
                className="px-8 py-3"
              >
                {isSubmitting ? '創建中...' : '簡單創建'}
              </Button>

              <Button
                onClick={handleQuickCreate}
                disabled={!appName.trim() || isSubmitting || (!generatedContent.description && !isGenerating)}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {isSubmitting ? '創建中...' : '使用 AI 內容創建'}
              </Button>
            </div>

            <div className="text-center text-sm text-gray-500 mt-4">
              <p>創建後您可以隨時編輯和完善應用程式資訊</p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default QuickCreateApp;