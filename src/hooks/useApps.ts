import { useState, useEffect, useCallback } from 'react'
import { App, FilterState } from '@/types'

interface UseAppsReturn {
  apps: App[]
  loading: boolean
  error: string | null
  pagination: {
    currentPage: number
    totalPages: number
    totalCount: number
    hasNext: boolean
    hasPrev: boolean
  } | null
  loadMore: () => void
  hasMore: boolean
  refetch: () => void
}

export function useApps(filters: FilterState): UseAppsReturn {
  const [apps, setApps] = useState<App[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState<UseAppsReturn['pagination']>(null)
  const [currentPage, setCurrentPage] = useState(1)

  const buildQueryString = useCallback((page: number = 1) => {
    const params = new URLSearchParams()
    
    params.set('page', page.toString())
    params.set('limit', '12')
    
    if (filters.category) params.set('category', filters.category)
    if (filters.search) params.set('search', filters.search)
    if (filters.sortBy) params.set('sortBy', filters.sortBy)
    if (filters.rating) params.set('rating', filters.rating.toString())
    if (filters.tags && filters.tags.length > 0) {
      params.set('tags', filters.tags.join(','))
    }
    if (filters.priceRange) {
      if (filters.priceRange.min !== undefined) {
        params.set('minPrice', filters.priceRange.min.toString())
      }
      if (filters.priceRange.max !== undefined) {
        params.set('maxPrice', filters.priceRange.max.toString())
      }
    }

    return params.toString()
  }, [filters])

  const fetchApps = useCallback(async (page: number = 1, append: boolean = false) => {
    try {
      setLoading(true)
      setError(null)

      const queryString = buildQueryString(page)
      const endpoint = filters.search ? '/api/apps/search' : '/api/apps'
      const response = await fetch(`${endpoint}?${queryString}`)
      
      if (!response.ok) {
        throw new Error('載入應用程式失敗')
      }

      const data = await response.json()
      
      if (data.success) {
        if (append) {
          setApps(prev => [...prev, ...data.data.apps])
        } else {
          setApps(data.data.apps)
        }
        setPagination(data.data.pagination)
        setCurrentPage(page)
      } else {
        throw new Error(data.error?.message || '載入失敗')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知錯誤')
    } finally {
      setLoading(false)
    }
  }, [buildQueryString, filters.search])

  const loadMore = useCallback(() => {
    if (pagination?.hasNext && !loading) {
      fetchApps(currentPage + 1, true)
    }
  }, [pagination?.hasNext, loading, currentPage, fetchApps])

  const refetch = useCallback(() => {
    setCurrentPage(1)
    fetchApps(1, false)
  }, [fetchApps])

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
    fetchApps(1, false)
  }, [filters])

  const hasMore = pagination?.hasNext || false

  return {
    apps,
    loading,
    error,
    pagination,
    loadMore,
    hasMore,
    refetch
  }
}