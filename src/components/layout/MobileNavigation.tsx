'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Home, 
  Package, 
  Gavel, 
  Users, 
  TrendingUp, 
  Heart,
  Menu,
  X
} from 'lucide-react';

interface MobileNavigationProps {
  userRole?: 'user' | 'creator' | 'admin';
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles?: ('user' | 'creator' | 'admin')[];
}

const MobileNavigation: React.FC<MobileNavigationProps> = ({ 
  userRole = 'user'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navItems: NavItem[] = [
    {
      href: '/',
      label: '首頁',
      icon: <Home className="h-5 w-5" />
    },
    {
      href: '/apps',
      label: '應用程式',
      icon: <Package className="h-5 w-5" />
    },
    {
      href: '/auctions',
      label: '拍賣',
      icon: <Gavel className="h-5 w-5" />
    },
    {
      href: '/creators',
      label: '創作者',
      icon: <Users className="h-5 w-5" />
    },
    {
      href: '/invest',
      label: '投資',
      icon: <TrendingUp className="h-5 w-5" />
    },
    {
      href: '/wishlist',
      label: '許願池',
      icon: <Heart className="h-5 w-5" />
    }
  ];

  const filteredNavItems = navItems.filter(item => 
    !item.roles || item.roles.includes(userRole)
  );

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg border border-gray-200"
        aria-label="Toggle mobile menu"
      >
        {isOpen ? (
          <X className="h-6 w-6 text-gray-600" />
        ) : (
          <Menu className="h-6 w-6 text-gray-600" />
        )}
      </button>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 z-40 bg-black bg-opacity-50"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Menu */}
      <nav className={cn(
        "md:hidden fixed top-0 left-0 z-40 h-full w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600"></div>
              <span className="font-bold text-lg">Vibe Coding</span>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="flex-1 py-4">
            <ul className="space-y-1 px-4">
              {filteredNavItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      'flex items-center space-x-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors',
                      isActive(item.href)
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    )}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex flex-col space-y-2">
              <Link
                href="/signin"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                登入
              </Link>
              <Link
                href="/signup"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
              >
                註冊
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Bottom Navigation for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 safe-area-pb">
        <div className="flex justify-around py-2">
          {filteredNavItems.slice(0, 5).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center space-y-1 px-3 py-2 text-xs font-medium transition-colors min-w-0',
                isActive(item.href)
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              )}
            >
              {item.icon}
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
};

export { MobileNavigation };