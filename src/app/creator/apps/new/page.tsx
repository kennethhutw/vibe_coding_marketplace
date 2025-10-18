'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, Upload, X, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';
import { useToastHelpers } from '@/hooks/useToastHelpers';

const NewApp = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showSuccess, showError } = useToastHelpers();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [uploadedLogoUrl, setUploadedLogoUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    longDescription: '',
    category: '',
    tags: [] as string[],
    pricing: {
      type: 'free' as 'free' | 'paid' | 'freemium',
      price: 0,
      currency: 'USD'
    },
    features: [] as string[],
    techStack: {
      frontend: [] as string[],
      backend: [] as string[],
      database: [] as string[],
      deployment: [] as string[]
    }
  });

  const [newTag, setNewTag] = useState('');
  const [newFeature, setNewFeature] = useState('');

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 檢查檔案類型
      if (!file.type.startsWith('image/')) {
        showError('請選擇圖片檔案');
        return;
      }
      
      // 檢查檔案大小 (5MB)
      if (file.size > 5 * 1024 * 1024) {
        showError('圖片檔案大小不能超過 5MB');
        return;
      }

      setLogoFile(file);
      
      // 創建預覽
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = async () => {
    // 如果有已上傳的 Logo URL，從服務器刪除
    if (uploadedLogoUrl) {
      try {
        const response = await fetch(`/api/upload/delete?url=${encodeURIComponent(uploadedLogoUrl)}`, {
          method: 'DELETE',
        });
        
        if (!response.ok) {
          console.error('Failed to delete logo from server');
        }
      } catch (error) {
        console.error('Error deleting logo:', error);
      }
    }
    
    setLogoFile(null);
    setLogoPreview(null);
    setUploadedLogoUrl(null);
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev],
          [child]: child === 'price' ? parseFloat(value) || 0 : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const addFeature = () => {
    if (newFeature.trim() && !formData.features.includes(newFeature.trim())) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, newFeature.trim()]
      }));
      setNewFeature('');
    }
  };

  const removeFeature = (featureToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter(feature => feature !== featureToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 驗證必填欄位
    if (!logoFile) {
      showError('請上傳應用程式 Logo');
      return;
    }

    setIsSubmitting(true);

    try {
      // 先上傳 Logo
      const logoFormData = new FormData();
      logoFormData.append('file', logoFile);
      logoFormData.append('type', 'app-logo');

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: logoFormData,
      });

      if (!uploadResponse.ok) {
        const uploadError = await uploadResponse.json();
        throw new Error(uploadError.error || 'Logo 上傳失敗');
      }

      const uploadResult = await uploadResponse.json();
      setUploadedLogoUrl(uploadResult.url); // 保存上傳的 URL
      
      // 創建應用程式
      const appData = {
        ...formData,
        media: {
          logo: uploadResult.url,
          screenshots: [],
          videos: []
        }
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
        showSuccess('應用程式創建成功！');
        router.push(`/creator/apps/${result.app.id}`);
      } else {
        const error = await response.json();
        throw new Error(error.error?.message || error.message || '創建應用程式失敗');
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
      <div className="container mx-auto px-4 py-8">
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
          <h1 className="text-3xl font-bold text-gray-900">新增應用程式</h1>
          <p className="text-gray-600 mt-2">填寫應用程式的基本資訊</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="max-w-4xl">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">基本資訊</h2>
              
              {/* Logo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  應用程式 Logo *
                </label>
                <div className="flex items-start space-x-4">
                  {/* Logo Preview */}
                  <div className="flex-shrink-0">
                    {logoPreview ? (
                      <div className="relative">
                        <img
                          src={logoPreview}
                          alt="Logo preview"
                          className="w-20 h-20 rounded-lg object-cover border border-gray-300"
                        />
                        <button
                          type="button"
                          onClick={removeLogo}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  {/* Upload Button */}
                  <div className="flex-1">
                    <input
                      type="file"
                      id="logo"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="logo"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {logoFile ? '更換 Logo' : '上傳 Logo'}
                    </label>
                    <p className="mt-2 text-xs text-gray-500">
                      支援 JPG、PNG 格式，檔案大小不超過 5MB
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  應用程式名稱 *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  placeholder="輸入應用程式名稱"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  簡短描述 *
                </label>
                <textarea
                  id="description"
                  name="description"
                  required
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  placeholder="簡短描述您的應用程式功能"
                />
              </div>

              <div>
                <label htmlFor="longDescription" className="block text-sm font-medium text-gray-700 mb-2">
                  詳細描述 *
                </label>
                <textarea
                  id="longDescription"
                  name="longDescription"
                  required
                  rows={6}
                  value={formData.longDescription}
                  onChange={handleInputChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  placeholder="詳細描述您的應用程式功能、特色和使用方式"
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  分類 *
                </label>
                <select
                  id="category"
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleInputChange}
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

            {/* Tags */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">標籤</h2>
              
              <div>
                <div className="flex space-x-2 mb-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    placeholder="輸入標籤"
                  />
                  <Button type="button" onClick={addTag} variant="outline">
                    新增
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">功能特色</h2>
              
              <div>
                <div className="flex space-x-2 mb-2">
                  <input
                    type="text"
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                    className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    placeholder="輸入功能特色"
                  />
                  <Button type="button" onClick={addFeature} variant="outline">
                    新增
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                    >
                      <span className="text-sm">{feature}</span>
                      <button
                        type="button"
                        onClick={() => removeFeature(feature)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">定價</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="pricing.type" className="block text-sm font-medium text-gray-700 mb-2">
                    定價模式 *
                  </label>
                  <select
                    id="pricing.type"
                    name="pricing.type"
                    required
                    value={formData.pricing.type}
                    onChange={handleInputChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <option value="free">免費</option>
                    <option value="paid">付費</option>
                    <option value="freemium">免費增值</option>
                  </select>
                </div>

                {formData.pricing.type !== 'free' && (
                  <div>
                    <label htmlFor="pricing.price" className="block text-sm font-medium text-gray-700 mb-2">
                      價格
                    </label>
                    <input
                      type="number"
                      id="pricing.price"
                      name="pricing.price"
                      min="0"
                      step="0.01"
                      value={formData.pricing.price}
                      onChange={handleInputChange}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      placeholder="0.00"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <Button type="button" variant="outline" asChild>
                <Link href="/creator/apps">取消</Link>
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? '創建中...' : '創建應用程式'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </MainLayout>
  );
};

export default NewApp;