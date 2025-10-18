/**
 * Centralized routing configuration for the Vibe Coding Platform
 * This file contains all route definitions and navigation utilities
 */

// Route definitions
export const routes = {
  // Public routes
  home: '/',
  apps: {
    list: '/apps',
    detail: (id: string) => `/apps/${id}`,
    search: (query?: string) => query ? `/apps?search=${encodeURIComponent(query)}` : '/apps',
    category: (category: string) => `/apps?category=${encodeURIComponent(category)}`,
  },
  auctions: {
    list: '/auctions',
    detail: (id: string) => `/auctions/${id}`,
    search: (query?: string) => query ? `/auctions?search=${encodeURIComponent(query)}` : '/auctions',
    category: (category: string) => `/auctions?category=${encodeURIComponent(category)}`,
  },
  creators: {
    list: '/creators',
    profile: (username: string) => `/creators/${username}`,
    search: (query?: string) => query ? `/creators?search=${encodeURIComponent(query)}` : '/creators',
  },
  invest: {
    list: '/invest',
    app: (appId: string) => `/invest?app=${appId}`,
  },
  wishlist: {
    list: '/wishlist',
    detail: (id: string) => `/wishlist/${id}`,
    create: '/wishlist?create=true',
  },
  search: {
    general: (query: string, type?: string) => {
      const params = new URLSearchParams({ q: query })
      if (type) params.append('type', type)
      return `/search?${params.toString()}`
    },
    apps: (query: string) => `/search?q=${encodeURIComponent(query)}&type=apps`,
    auctions: (query: string) => `/search?q=${encodeURIComponent(query)}&type=auctions`,
    creators: (query: string) => `/search?q=${encodeURIComponent(query)}&type=creators`,
  },

  // Authentication routes
  auth: {
    signin: '/signin',
    signup: '/signup',
    signout: '/signout',
  },

  // User dashboard routes
  dashboard: {
    overview: '/dashboard',
    profile: '/profile',
    bids: '/dashboard?tab=bids',
    watchlist: '/dashboard?tab=watchlist',
    won: '/dashboard?tab=won',
    transactions: '/dashboard?tab=transactions',
    notifications: '/dashboard?tab=notifications',
    preferences: '/dashboard?tab=preferences',
  },

  // Creator routes
  creator: {
    dashboard: '/creator/dashboard',
    apps: '/creator/apps',
    auctions: '/creator/auctions',
    analytics: '/creator/analytics',
    settings: '/creator/settings',
  },

  // Admin routes
  admin: {
    dashboard: '/admin',
    users: '/admin/users',
    apps: '/admin/apps',
    auctions: '/admin/auctions',
    reviews: '/admin/reviews',
    disputes: '/admin/disputes',
    analytics: '/admin/analytics',
    settings: '/admin/settings',
  },

  // API routes
  api: {
    apps: {
      list: '/api/apps',
      detail: (id: string) => `/api/apps/${id}`,
      create: '/api/apps',
      update: (id: string) => `/api/apps/${id}`,
      delete: (id: string) => `/api/apps/${id}`,
    },
    auctions: {
      list: '/api/auctions',
      detail: (id: string) => `/api/auctions/${id}`,
      create: '/api/auctions',
      bid: (id: string) => `/api/auctions/${id}/bid`,
    },
    users: {
      profile: '/api/user/profile',
      dashboard: '/api/user/dashboard/stats',
    },
    search: '/api/search',
    wishlist: {
      list: '/api/wishlist',
      detail: (id: string) => `/api/wishlist/${id}`,
      create: '/api/wishlist',
      vote: (id: string) => `/api/wishlist/${id}/vote`,
      proposals: (id: string) => `/api/wishlist/${id}/proposals`,
    },
  },
} as const

// Navigation utilities
export const navigation = {
  /**
   * Navigate to app detail page
   */
  toApp: (appId: string) => routes.apps.detail(appId),

  /**
   * Navigate to auction detail page
   */
  toAuction: (auctionId: string) => routes.auctions.detail(auctionId),

  /**
   * Navigate to creator profile
   */
  toCreator: (username: string) => routes.creators.profile(username),

  /**
   * Navigate to search with query
   */
  toSearch: (query: string, type?: 'apps' | 'auctions' | 'creators') => 
    routes.search.general(query, type),

  /**
   * Navigate to apps with filters
   */
  toAppsWithFilters: (filters: {
    category?: string
    search?: string
    sortBy?: string
    rating?: number
    tags?: string[]
    pricingTypes?: string[]
  }) => {
    const params = new URLSearchParams()
    if (filters.category) params.append('category', filters.category)
    if (filters.search) params.append('search', filters.search)
    if (filters.sortBy) params.append('sortBy', filters.sortBy)
    if (filters.rating) params.append('rating', filters.rating.toString())
    if (filters.tags && filters.tags.length > 0) {
      params.append('tags', filters.tags.join(','))
    }
    if (filters.pricingTypes && filters.pricingTypes.length > 0) {
      params.append('pricingTypes', filters.pricingTypes.join(','))
    }
    
    const queryString = params.toString()
    return queryString ? `/apps?${queryString}` : '/apps'
  },

  /**
   * Navigate to auctions with filters
   */
  toAuctionsWithFilters: (filters: {
    status?: string
    category?: string
    sortBy?: string
  }) => {
    const params = new URLSearchParams()
    if (filters.status) params.append('status', filters.status)
    if (filters.category) params.append('category', filters.category)
    if (filters.sortBy) params.append('sortBy', filters.sortBy)
    
    const queryString = params.toString()
    return queryString ? `/auctions?${queryString}` : '/auctions'
  },

  /**
   * Navigate to investment page for specific app
   */
  toInvestInApp: (appId: string) => routes.invest.app(appId),

  /**
   * Navigate to wishlist detail
   */
  toWishlistItem: (itemId: string) => routes.wishlist.detail(itemId),
}

// Breadcrumb utilities
export const breadcrumbs = {
  /**
   * Generate breadcrumbs for app pages
   */
  forApp: (app?: { title: string; category: string }) => [
    { label: '首頁', href: routes.home },
    { label: '應用程式', href: routes.apps.list },
    ...(app ? [
      { label: app.category, href: routes.apps.category(app.category) },
      { label: app.title, href: '#', current: true }
    ] : [])
  ],

  /**
   * Generate breadcrumbs for auction pages
   */
  forAuction: (auction?: { title: string }) => [
    { label: '首頁', href: routes.home },
    { label: '拍賣', href: routes.auctions.list },
    ...(auction ? [
      { label: auction.title, href: '#', current: true }
    ] : [])
  ],

  /**
   * Generate breadcrumbs for creator pages
   */
  forCreator: (creator?: { displayName: string }) => [
    { label: '首頁', href: routes.home },
    { label: '創作者', href: routes.creators.list },
    ...(creator ? [
      { label: creator.displayName, href: '#', current: true }
    ] : [])
  ],

  /**
   * Generate breadcrumbs for search pages
   */
  forSearch: (query?: string, type?: string) => [
    { label: '首頁', href: routes.home },
    { 
      label: query ? `搜尋結果: "${query}"` : '搜尋', 
      href: '#', 
      current: true 
    }
  ],

  /**
   * Generate breadcrumbs for wishlist pages
   */
  forWishlist: (item?: { title: string }) => [
    { label: '首頁', href: routes.home },
    { label: '許願池', href: routes.wishlist.list },
    ...(item ? [
      { label: item.title, href: '#', current: true }
    ] : [])
  ],

  /**
   * Generate breadcrumbs for dashboard pages
   */
  forDashboard: (section?: string) => [
    { label: '首頁', href: routes.home },
    { label: '儀表板', href: routes.dashboard.overview },
    ...(section ? [
      { label: section, href: '#', current: true }
    ] : [])
  ],
}

// URL parameter utilities
export const urlParams = {
  /**
   * Parse app filters from URL search params
   */
  parseAppFilters: (searchParams: URLSearchParams) => ({
    category: searchParams.get('category') || undefined,
    search: searchParams.get('search') || undefined,
    sortBy: searchParams.get('sortBy') || 'newest',
    rating: searchParams.get('rating') ? parseFloat(searchParams.get('rating')!) : undefined,
    tags: searchParams.get('tags')?.split(',').filter(Boolean) || [],
    pricingTypes: searchParams.get('pricingTypes')?.split(',').filter(Boolean) || []
  }),

  /**
   * Parse auction filters from URL search params
   */
  parseAuctionFilters: (searchParams: URLSearchParams) => ({
    status: searchParams.get('status') || 'active',
    category: searchParams.get('category') || undefined,
    sortBy: searchParams.get('sortBy') || 'endTime'
  }),

  /**
   * Parse search filters from URL search params
   */
  parseSearchFilters: (searchParams: URLSearchParams) => ({
    query: searchParams.get('q') || '',
    type: searchParams.get('type') || 'all',
    category: searchParams.get('category') || '',
    sortBy: searchParams.get('sortBy') || 'relevance',
    priceRange: searchParams.get('priceRange') || '',
    rating: searchParams.get('rating') || ''
  }),
}

// Route validation utilities
export const routeValidation = {
  /**
   * Check if a route requires authentication
   */
  requiresAuth: (pathname: string): boolean => {
    const authRequiredPaths = [
      '/dashboard',
      '/profile',
      '/creator',
      '/admin',
    ]
    return authRequiredPaths.some(path => pathname.startsWith(path))
  },

  /**
   * Check if a route requires specific role
   */
  requiresRole: (pathname: string): 'user' | 'creator' | 'admin' | null => {
    if (pathname.startsWith('/creator')) return 'creator'
    if (pathname.startsWith('/admin')) return 'admin'
    return null
  },

  /**
   * Check if current user can access route
   */
  canAccess: (pathname: string, userRole?: string): boolean => {
    const requiredRole = routeValidation.requiresRole(pathname)
    if (!requiredRole) return true
    
    if (requiredRole === 'admin') return userRole === 'admin'
    if (requiredRole === 'creator') return userRole === 'creator' || userRole === 'admin'
    
    return true
  },
}

export default routes