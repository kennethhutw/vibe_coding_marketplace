'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { breadcrumbs } from '@/lib/routes';

interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[];
  className?: string;
  // Predefined breadcrumb types
  type?: 'app' | 'auction' | 'creator' | 'search' | 'wishlist' | 'dashboard';
  data?: any; // Context data for generating breadcrumbs
  showHome?: boolean;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ 
  items, 
  className,
  type,
  data,
  showHome = true
}) => {
  // Generate breadcrumbs based on type
  let breadcrumbItems: BreadcrumbItem[] = items || [];
  
  if (type && !items) {
    switch (type) {
      case 'app':
        breadcrumbItems = breadcrumbs.forApp(data);
        break;
      case 'auction':
        breadcrumbItems = breadcrumbs.forAuction(data);
        break;
      case 'creator':
        breadcrumbItems = breadcrumbs.forCreator(data);
        break;
      case 'search':
        breadcrumbItems = breadcrumbs.forSearch(data?.query, data?.type);
        break;
      case 'wishlist':
        breadcrumbItems = breadcrumbs.forWishlist(data);
        break;
      case 'dashboard':
        breadcrumbItems = breadcrumbs.forDashboard(data?.section);
        break;
      default:
        breadcrumbItems = [];
    }
  }

  // Filter out home item if it's already included and showHome is true
  const filteredItems = breadcrumbItems.filter(item => item.label !== '首頁');

  return (
    <nav className={cn('flex', className)} aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2">
        {/* Home icon */}
        {showHome && (
          <li>
            <Link
              href="/"
              className="text-gray-400 hover:text-gray-500 transition-colors"
            >
              <Home className="h-4 w-4" />
              <span className="sr-only">首頁</span>
            </Link>
          </li>
        )}

        {filteredItems.map((item, index) => (
          <li key={index} className="flex items-center">
            {(showHome || index > 0) && (
              <ChevronRight className="h-4 w-4 text-gray-400 mx-2" />
            )}
            {item.href && !item.current ? (
              <Link
                href={item.href}
                className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={cn(
                  'text-sm font-medium',
                  item.current
                    ? 'text-gray-900'
                    : 'text-gray-500'
                )}
                aria-current={item.current ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export { Breadcrumb };