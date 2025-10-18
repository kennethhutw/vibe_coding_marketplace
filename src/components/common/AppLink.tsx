'use client'

import React from 'react'
import Link from 'next/link'
import { useNavigation } from '@/hooks/useNavigation'
import { cn } from '@/lib/utils'

interface AppLinkProps {
  // Link destination types
  to?: 'app' | 'auction' | 'creator' | 'search' | 'wishlist' | 'dashboard' | 'profile'
  
  // IDs and parameters
  appId?: string
  auctionId?: string
  username?: string
  wishlistId?: string
  query?: string
  searchType?: 'apps' | 'auctions' | 'creators'
  
  // Direct href (overrides type-based routing)
  href?: string
  
  // Link behavior
  external?: boolean
  newTab?: boolean
  
  // Styling
  className?: string
  variant?: 'default' | 'button' | 'ghost' | 'link'
  size?: 'sm' | 'md' | 'lg'
  
  // Content
  children: React.ReactNode
  
  // Event handlers
  onClick?: (e: React.MouseEvent) => void
}

const AppLink: React.FC<AppLinkProps> = ({
  to,
  appId,
  auctionId,
  username,
  wishlistId,
  query,
  searchType,
  href,
  external = false,
  newTab = false,
  className,
  variant = 'default',
  size = 'md',
  children,
  onClick,
  ...props
}) => {
  const { routes } = useNavigation()

  // Generate href based on type
  let linkHref = href || '#'
  
  if (!href && to) {
    switch (to) {
      case 'app':
        linkHref = appId ? routes.apps.detail(appId) : routes.apps.list
        break
      case 'auction':
        linkHref = auctionId ? routes.auctions.detail(auctionId) : routes.auctions.list
        break
      case 'creator':
        linkHref = username ? routes.creators.profile(username) : routes.creators.list
        break
      case 'search':
        linkHref = query ? routes.search.general(query, searchType) : '/search'
        break
      case 'wishlist':
        linkHref = wishlistId ? routes.wishlist.detail(wishlistId) : routes.wishlist.list
        break
      case 'dashboard':
        linkHref = routes.dashboard.overview
        break
      case 'profile':
        linkHref = routes.dashboard.profile
        break
      default:
        linkHref = '/'
    }
  }

  // Variant styles
  const variantStyles = {
    default: '',
    button: 'inline-flex items-center justify-center rounded-md bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors',
    ghost: 'inline-flex items-center justify-center rounded-md text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors',
    link: 'text-blue-600 hover:text-blue-700 underline-offset-4 hover:underline transition-colors'
  }

  // Size styles
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  }

  const combinedClassName = cn(
    variantStyles[variant],
    variant !== 'default' && variant !== 'link' ? sizeStyles[size] : '',
    className
  )

  // Handle external links
  if (external || linkHref.startsWith('http')) {
    return (
      <a
        href={linkHref}
        target={newTab ? '_blank' : undefined}
        rel={newTab ? 'noopener noreferrer' : undefined}
        className={combinedClassName}
        onClick={onClick}
        {...props}
      >
        {children}
      </a>
    )
  }

  // Internal Next.js Link
  return (
    <Link
      href={linkHref}
      className={combinedClassName}
      onClick={onClick}
      {...props}
    >
      {children}
    </Link>
  )
}

// Convenience components for common link types
export const AppDetailLink: React.FC<Omit<AppLinkProps, 'to'> & { appId: string }> = (props) => (
  <AppLink to="app" {...props} />
)

export const AuctionDetailLink: React.FC<Omit<AppLinkProps, 'to'> & { auctionId: string }> = (props) => (
  <AppLink to="auction" {...props} />
)

export const CreatorProfileLink: React.FC<Omit<AppLinkProps, 'to'> & { username: string }> = (props) => (
  <AppLink to="creator" {...props} />
)

export const SearchLink: React.FC<Omit<AppLinkProps, 'to'> & { query: string; searchType?: 'apps' | 'auctions' | 'creators' }> = (props) => (
  <AppLink to="search" {...props} />
)

export const WishlistItemLink: React.FC<Omit<AppLinkProps, 'to'> & { wishlistId: string }> = (props) => (
  <AppLink to="wishlist" {...props} />
)

export { AppLink }