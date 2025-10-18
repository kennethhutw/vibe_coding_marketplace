'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { Header } from '@/components/layout/Header';
import { Navigation } from '@/components/layout/Navigation';

interface AppLayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  showBottomNav?: boolean;
  requireAuth?: boolean;
  allowedRoles?: ('user' | 'creator' | 'admin')[];
}

const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  showSidebar = true,
  showBottomNav = true,
  requireAuth = false,
  allowedRoles = ['user', 'creator', 'admin']
}) => {
  const { data: session, status } = useSession();

  // 如果需要認證但用戶未登入，顯示登入提示
  if (requireAuth && status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header showSearch={true} showNotifications={false} />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">需要登入</h1>
          <p className="text-gray-600 mb-8">請先登入以訪問此頁面</p>
          <a
            href="/signin"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            前往登入
          </a>
        </div>
      </div>
    );
  }

  // 檢查用戶角色權限
  if (requireAuth && session?.user && !allowedRoles.includes(session.user.role as any)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header showSearch={true} showNotifications={true} />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">權限不足</h1>
          <p className="text-gray-600 mb-8">您沒有權限訪問此頁面</p>
          <a
            href="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            返回首頁
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        showSearch={true} 
        showNotifications={session?.user ? true : false} 
      />
      
      <div className="flex">
        {/* Desktop Sidebar */}
        {showSidebar && (
          <aside className="hidden md:flex md:w-64 md:flex-col">
            <div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200 overflow-y-auto">
              <Navigation 
                userRole={session?.user?.role as 'user' | 'creator' | 'admin' || 'user'}
                variant="sidebar"
              />
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className={`flex-1 ${showSidebar ? 'md:ml-0' : ''} ${showBottomNav ? 'pb-16 md:pb-0' : ''}`}>
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      {showBottomNav && (
        <Navigation 
          userRole={session?.user?.role as 'user' | 'creator' | 'admin' || 'user'}
          variant="bottom"
        />
      )}
    </div>
  );
};

export { AppLayout };