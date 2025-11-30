'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/Button';
import { NotificationCenter } from '@/components/features/notifications/NotificationCenter';
import {
  User,
  Settings,
  BarChart3,
  Shield,
  LogOut,
  ChevronDown,
  Search,
  Menu,
  Plus
} from 'lucide-react';
import { usePathname } from 'next/navigation';

interface HeaderProps {
  showSearch?: boolean;
  showNotifications?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  showSearch = true,
  showNotifications = true
}) => {
  const { data: session, status } = useSession();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentLocale, setCurrentLocale] = useState('en');

  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const user = session?.user;

  const pathname = usePathname();
  const activePath = pathname;

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const cookieValue = document.cookie
      .split('; ')
      .find(row => row.startsWith('NEXT_LOCALE='))
      ?.split('=')[1];
    if (cookieValue) {
      setCurrentLocale(cookieValue);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' });
  };

  const getUserInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const isActive = (href: string) => {
    if (href === '/') {
      return activePath === '/';
    }
    return activePath.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <div className="flex items-center space-x-4">
          <Link href="/" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600"></div>
            <span className="hidden font-bold sm:inline-block">Vibe Coding</span>
          </Link>
        </div>

        {/* Search Bar - Desktop */}
        {showSearch && (
          <div className="hidden flex-1 max-w-sm mx-4 md:flex">
            <form onSubmit={handleSearch} className="relative w-full">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="搜尋應用程式..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-md border border-gray-300 bg-white pl-10 pr-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
            </form>
          </div>
        )}

        {/* Navigation & User Menu */}
        <div className="flex items-center space-x-4">
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/apps" className={`text-sm font-medium text-gray-700  ${isActive('/apps') ? ' text-blue-700 underline underline-offset-8' : 'text-gray-700'} hover:text-gray-900`}>
              應用程式
            </Link>
            <Link href="/auctions" className={`text-sm font-medium text-gray-700  ${isActive('/auctions') ? ' text-blue-700 underline underline-offset-8' : 'text-gray-700'} hover:text-gray-900`}>
              拍賣
            </Link>
            <Link href="/creators" className={`text-sm font-medium text-gray-700  ${isActive('/creators') ? ' text-blue-700 underline underline-offset-8' : 'text-gray-700'} hover:text-gray-900`}>
              創作者
            </Link>
            <Link href="/invest" className={`text-sm font-medium text-gray-700  ${isActive('/invest') ? ' text-blue-700 underline underline-offset-8' : 'text-gray-700'} hover:text-gray-900`}>
              投資
            </Link>
          </nav>

          {/* Add App Button */}
          {user ? (
            <Button
              size="sm"
              className="hidden sm:flex items-center space-x-2"
              asChild
            >
              <Link href="/creator/apps/new">
                <Plus className="h-4 w-4" />
                <span>新增應用程式</span>
              </Link>
            </Button>
          ) : (
            <Button
              size="sm"
              className="hidden sm:flex items-center space-x-2"
              onClick={() => window.location.href = '/signin?callbackUrl=/creator/apps/quick-create'}
            >
              <Plus className="h-4 w-4" />
              <span>新增應用程式</span>
            </Button>
          )}

          {/* Notifications */}
          {showNotifications && user && (
            <NotificationCenter />
          )}

          {/* Language Switcher */}
          <div className="relative">
            <select
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              value={currentLocale}
              onChange={(e) => {
                const newLocale = e.target.value;
                document.cookie = `NEXT_LOCALE=${newLocale};path=/;max-age=31536000`;
                window.location.reload();
              }}
            >
              <option value="en">English</option>
              <option value="zh-TW">繁體中文</option>
            </select>
          </div>

          {/* User Menu or Auth Buttons */}
          {status === 'loading' ? (
            <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse" />
          ) : user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-2 rounded-lg bg-gray-50 p-2 hover:bg-gray-100 transition-colors"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || user.email || 'User'}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                    {getUserInitials(user.name || user.email || 'U')}
                  </div>
                )}
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {user.name ? user.name : "no name"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {user.role === 'admin' ? '管理員' : user.role === 'creator' ? '創作者' : '用戶'}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>

              {/* Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-lg border border-gray-200 bg-white py-2 shadow-lg z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">
                      {user.name ? user.name : "no name"}
                    </p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <BarChart3 className="mr-3 h-4 w-4" />
                      儀表板
                    </Link>
                    <Link
                      href="/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <User className="mr-3 h-4 w-4" />
                      個人資料
                    </Link>
                    <Link
                      href="/creator/apps"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <svg className="mr-3 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>

                      應用程式
                    </Link>
                    <Link
                      href="/settings"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <Settings className="mr-3 h-4 w-4" />
                      設定
                    </Link>
                  </div>

                  {/* Role-specific menu items */}
                  {(user.role === 'creator' || user.role === 'admin') && (
                    <div className="py-1 border-t border-gray-100">
                      {user.role === 'creator' && (
                        <Link
                          href="/creator"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <BarChart3 className="mr-3 h-4 w-4" />
                          創作者中心
                        </Link>
                      )}
                      {user.role === 'admin' && (
                        <Link
                          href="/admin"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <Shield className="mr-3 h-4 w-4" />
                          管理後台
                        </Link>
                      )}
                    </div>
                  )}

                  <div className="py-1 border-t border-gray-100">
                    <button
                      onClick={handleSignOut}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="mr-3 h-4 w-4" />
                      登出
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/signin">登入</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/signup">註冊</Link>
              </Button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden rounded-md p-2 text-gray-400 hover:text-gray-500"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white" ref={mobileMenuRef}>
          {/* Mobile Search */}
          {showSearch && (
            <div className="px-4 py-3 border-b border-gray-200">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜尋應用程式..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 w-full rounded-md border border-gray-300 bg-white pl-10 pr-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                />
              </form>
            </div>
          )}

          {/* Mobile Navigation */}
          <div className="px-4 py-2 space-y-1">
            <Link
              href="/apps"
              className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              應用程式
            </Link>
            <Link
              href="/auctions"
              className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              拍賣
            </Link>
            <Link
              href="/creators"
              className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              創作者
            </Link>
            <Link
              href="/invest"
              className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              投資
            </Link>

            {/* Mobile Add App Button */}
            {user ? (
              <Link
                href="/creator/apps/quick-create"
                className="flex items-center space-x-2 px-3 py-2 text-base font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Plus className="h-4 w-4" />
                <span>新增應用程式</span>
              </Link>
            ) : (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  window.location.href = '/signin?callbackUrl=/creator/apps/quick-create';
                }}
                className="flex items-center space-x-2 px-3 py-2 text-base font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md w-full"
              >
                <Plus className="h-4 w-4" />
                <span>新增應用程式</span>
              </button>
            )}
          </div>

          {/* Mobile User Menu */}
          {user && (
            <div className="px-4 py-2 border-t border-gray-200">
              <div className="flex items-center space-x-3 px-3 py-2">
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || user.email || 'User'}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                    {getUserInitials(user.name || user.email || 'U')}
                  </div>
                )}
                <div>
                  <p className="text-base font-medium text-gray-900">
                    {user.name ? user.name : "no name"}
                  </p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </div>

              <div className="mt-2 space-y-1">
                <Link
                  href="/dashboard"
                  className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  儀表板
                </Link>
                <Link
                  href="/profile"
                  className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  個人資料
                </Link>
                {user.role === 'creator' && (
                  <Link
                    href="/creator"
                    className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    創作者中心
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    管理後台
                  </Link>
                )}
                <button
                  onClick={handleSignOut}
                  className="block w-full text-left px-3 py-2 text-base font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md"
                >
                  登出
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export { Header };