'use client';

import React, { useState } from 'react';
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
import { 
  LoadingSpinner, 
  LoadingState, 
  Skeleton, 
  CardSkeleton, 
  ListSkeleton,
  useToastHelpers 
} from '@/components/common';
import { MainLayout } from '@/components/layout';

export default function ComponentsDemo() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToastHelpers();

  const mockUser = {
    id: '1',
    username: 'testuser',
    displayName: '測試用戶',
    avatar: '',
    role: 'user' as const
  };

  const handleToastDemo = (type: 'success' | 'error' | 'warning' | 'info') => {
    const messages = {
      success: '操作成功完成！',
      error: '發生錯誤，請稍後再試。',
      warning: '請注意這個警告訊息。',
      info: '這是一個資訊通知。'
    };
    
    toast[type](messages[type], `${type.toUpperCase()} 通知`);
  };

  const handleLoadingDemo = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 3000);
  };

  return (
    <MainLayout user={mockUser} showSidebar={true}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">UI 組件展示</h1>
          <p className="mt-2 text-gray-600">
            這個頁面展示了所有可用的 UI 組件和它們的使用方式。
          </p>
        </div>

        {/* Buttons */}
        <Card>
          <CardHeader>
            <CardTitle>按鈕組件</CardTitle>
            <CardDescription>不同樣式和大小的按鈕</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button variant="primary">主要按鈕</Button>
                <Button variant="secondary">次要按鈕</Button>
                <Button variant="outline">外框按鈕</Button>
                <Button variant="ghost">幽靈按鈕</Button>
                <Button variant="destructive">危險按鈕</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm">小按鈕</Button>
                <Button size="md">中按鈕</Button>
                <Button size="lg">大按鈕</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button loading>載入中...</Button>
                <Button disabled>禁用按鈕</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cards */}
        <Card>
          <CardHeader>
            <CardTitle>卡片組件</CardTitle>
            <CardDescription>展示內容的卡片容器</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>範例卡片</CardTitle>
                  <CardDescription>這是一個範例卡片的描述</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    卡片內容可以包含任何類型的資訊，包括文字、圖片、按鈕等。
                  </p>
                </CardContent>
                <CardFooter>
                  <Button size="sm">查看更多</Button>
                </CardFooter>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>另一個卡片</CardTitle>
                  <CardDescription>展示卡片的靈活性</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">狀態</span>
                      <span className="text-sm font-medium text-green-600">活躍</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">類型</span>
                      <span className="text-sm font-medium">範例</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Modal */}
        <Card>
          <CardHeader>
            <CardTitle>模態框組件</CardTitle>
            <CardDescription>彈出式對話框</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setIsModalOpen(true)}>
              開啟模態框
            </Button>
            
            <Modal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              title="範例模態框"
              description="這是一個範例模態框的描述"
            >
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  模態框可以包含任何內容，包括表單、確認對話框等。
                </p>
                <div className="flex justify-end space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsModalOpen(false)}
                  >
                    取消
                  </Button>
                  <Button onClick={() => setIsModalOpen(false)}>
                    確認
                  </Button>
                </div>
              </div>
            </Modal>
          </CardContent>
        </Card>

        {/* Forms */}
        <Card>
          <CardHeader>
            <CardTitle>表單組件</CardTitle>
            <CardDescription>各種表單輸入元素</CardDescription>
          </CardHeader>
          <CardContent>
            <Form className="max-w-md">
              <FormField>
                <FormLabel required>姓名</FormLabel>
                <FormInput placeholder="請輸入您的姓名" />
              </FormField>
              
              <FormField>
                <FormLabel>電子郵件</FormLabel>
                <FormInput type="email" placeholder="example@email.com" />
                <FormError>請輸入有效的電子郵件地址</FormError>
              </FormField>
              
              <FormField>
                <FormLabel>類別</FormLabel>
                <FormSelect>
                  <option value="">請選擇類別</option>
                  <option value="web">網頁應用</option>
                  <option value="mobile">行動應用</option>
                  <option value="desktop">桌面應用</option>
                </FormSelect>
              </FormField>
              
              <FormField>
                <FormLabel>描述</FormLabel>
                <FormTextarea placeholder="請輸入描述..." rows={3} />
              </FormField>
              
              <Button type="submit" className="w-full">
                提交表單
              </Button>
            </Form>
          </CardContent>
        </Card>

        {/* Loading States */}
        <Card>
          <CardHeader>
            <CardTitle>載入狀態組件</CardTitle>
            <CardDescription>各種載入和骨架屏效果</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-medium mb-2">載入指示器</h4>
                <div className="flex items-center space-x-4">
                  <LoadingSpinner size="sm" />
                  <LoadingSpinner size="md" />
                  <LoadingSpinner size="lg" />
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-2">載入狀態</h4>
                <Button onClick={handleLoadingDemo}>
                  觸發載入狀態 (3秒)
                </Button>
                {isLoading && (
                  <div className="mt-4">
                    <LoadingState message="正在載入資料..." />
                  </div>
                )}
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-2">骨架屏</h4>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                  <CardSkeleton />
                  <ListSkeleton count={2} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Toast Notifications */}
        <Card>
          <CardHeader>
            <CardTitle>通知組件</CardTitle>
            <CardDescription>Toast 通知系統</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button 
                variant="outline" 
                onClick={() => handleToastDemo('success')}
              >
                成功通知
              </Button>
              <Button 
                variant="outline" 
                onClick={() => handleToastDemo('error')}
              >
                錯誤通知
              </Button>
              <Button 
                variant="outline" 
                onClick={() => handleToastDemo('warning')}
              >
                警告通知
              </Button>
              <Button 
                variant="outline" 
                onClick={() => handleToastDemo('info')}
              >
                資訊通知
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}