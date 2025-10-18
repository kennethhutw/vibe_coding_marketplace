'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { Header } from './Header';
import { Navigation } from './Navigation';
import { Footer } from './Footer';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ToastProvider } from '@/components/common/Toast';

interface MainLayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  sidebarContent?: React.ReactNode;
  user?: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
    role: 'user' | 'creator' | 'admin';
  };
  showSearch?: boolean;
  showNotifications?: boolean;
}

const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  showSidebar = true,
  sidebarContent,
  user,
  showSearch = true,
  showNotifications = true
}) => {
  const { data: session } = useSession();
  const currentUser = user || session?.user;
  return (
    <ToastProvider>
      <div className="min-h-screen bg-gray-50">
        <Header
          showSearch={showSearch}
          showNotifications={showNotifications}
        />
        {/*   role: {currentUser?.role} */}
        <div className="flex">
          {/* Sidebar */}
          {showSidebar && (
            <aside className="hidden md:flex md:w-64 md:flex-col">
              <div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200 overflow-y-auto">
                {sidebarContent || (
                  <Navigation
                    userRole={currentUser?.role as 'user' | 'creator' | 'admin'}
                    variant="sidebar"
                  />
                )}
              </div>
            </aside>
          )}

          {/* Main Content */}
          <main className={`flex-1 ${showSidebar ? 'md:ml-0' : ''}`}>
            <ErrorBoundary>
              <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                  {children}
                </div>
              </div>
            </ErrorBoundary>
          </main>
        </div>

        <Footer />

        {/* Mobile Navigation */}
        <Navigation
          userRole={currentUser?.role as 'user' | 'creator' | 'admin'}
          variant="bottom"
        />
      </div>
    </ToastProvider>
  );
};

export { MainLayout };