import { useRouter } from 'next/navigation'
import { useCallback } from 'react'
import { routes, navigation } from '@/lib/routes'

/**
 * Custom hook for navigation utilities
 * Provides type-safe navigation methods and route helpers
 */
export const useNavigation = () => {
  const router = useRouter()

  // Basic navigation methods
  const navigateTo = useCallback((path: string) => {
    router.push(path)
  }, [router])

  const navigateBack = useCallback(() => {
    router.back()
  }, [router])

  const navigateReplace = useCallback((path: string) => {
    router.replace(path)
  }, [router])

  // App-specific navigation methods
  const goToApp = useCallback((appId: string) => {
    router.push(navigation.toApp(appId))
  }, [router])

  const goToAuction = useCallback((auctionId: string) => {
    router.push(navigation.toAuction(auctionId))
  }, [router])

  const goToCreator = useCallback((username: string) => {
    router.push(navigation.toCreator(username))
  }, [router])

  const goToSearch = useCallback((query: string, type?: 'apps' | 'auctions' | 'creators') => {
    router.push(navigation.toSearch(query, type))
  }, [router])

  const goToAppsWithFilters = useCallback((filters: {
    category?: string
    search?: string
    sortBy?: string
    rating?: number
    tags?: string[]
    pricingTypes?: string[]
  }) => {
    router.push(navigation.toAppsWithFilters(filters))
  }, [router])

  const goToAuctionsWithFilters = useCallback((filters: {
    status?: string
    category?: string
    sortBy?: string
  }) => {
    router.push(navigation.toAuctionsWithFilters(filters))
  }, [router])

  const goToInvestInApp = useCallback((appId: string) => {
    router.push(navigation.toInvestInApp(appId))
  }, [router])

  const goToWishlistItem = useCallback((itemId: string) => {
    router.push(navigation.toWishlistItem(itemId))
  }, [router])

  // Dashboard navigation
  const goToDashboard = useCallback((tab?: string) => {
    const path = tab ? `/dashboard?tab=${tab}` : routes.dashboard.overview
    router.push(path)
  }, [router])

  const goToProfile = useCallback(() => {
    router.push(routes.dashboard.profile)
  }, [router])

  // Auth navigation
  const goToSignIn = useCallback((redirectTo?: string) => {
    const path = redirectTo 
      ? `${routes.auth.signin}?redirect=${encodeURIComponent(redirectTo)}`
      : routes.auth.signin
    router.push(path)
  }, [router])

  const goToSignUp = useCallback((redirectTo?: string) => {
    const path = redirectTo 
      ? `${routes.auth.signup}?redirect=${encodeURIComponent(redirectTo)}`
      : routes.auth.signup
    router.push(path)
  }, [router])

  // Creator navigation
  const goToCreatorDashboard = useCallback(() => {
    router.push(routes.creator.dashboard)
  }, [router])

  // Admin navigation
  const goToAdminDashboard = useCallback(() => {
    router.push(routes.admin.dashboard)
  }, [router])

  // URL manipulation helpers
  const updateSearchParams = useCallback((params: Record<string, string | null>) => {
    const url = new URL(window.location.href)
    
    Object.entries(params).forEach(([key, value]) => {
      if (value === null) {
        url.searchParams.delete(key)
      } else {
        url.searchParams.set(key, value)
      }
    })

    router.push(url.pathname + url.search, { scroll: false })
  }, [router])

  const addSearchParam = useCallback((key: string, value: string) => {
    updateSearchParams({ [key]: value })
  }, [updateSearchParams])

  const removeSearchParam = useCallback((key: string) => {
    updateSearchParams({ [key]: null })
  }, [updateSearchParams])

  // External navigation
  const openExternal = useCallback((url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }, [])

  return {
    // Basic navigation
    navigateTo,
    navigateBack,
    navigateReplace,

    // App-specific navigation
    goToApp,
    goToAuction,
    goToCreator,
    goToSearch,
    goToAppsWithFilters,
    goToAuctionsWithFilters,
    goToInvestInApp,
    goToWishlistItem,

    // Dashboard navigation
    goToDashboard,
    goToProfile,

    // Auth navigation
    goToSignIn,
    goToSignUp,

    // Role-specific navigation
    goToCreatorDashboard,
    goToAdminDashboard,

    // URL manipulation
    updateSearchParams,
    addSearchParam,
    removeSearchParam,

    // External navigation
    openExternal,

    // Route constants for direct access
    routes,
  }
}

export default useNavigation