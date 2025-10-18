'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { MainLayout } from '@/components/layout'
import { AppGrid } from '@/components/features/apps/AppGrid'
import { AppFilters } from '@/components/features/apps/AppFilters'
import { AppSearch } from '@/components/features/apps/AppSearch'
import { ViewToggle } from '@/components/features/apps/ViewToggle'
import { QuickFilters } from '@/components/features/apps/QuickFilters'
import { LoadingSpinner } from '@/components/common'
import { useApps } from '@/hooks/useApps'
import { FilterState } from '@/types'

export default function AppsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // State management
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [paginationMode, setPaginationMode] = useState<'infinite' | 'pagination'>('infinite')
  const [filters, setFilters] = useState<FilterState>({
    category: searchParams.get('category') || undefined,
    search: searchParams.get('search') || undefined,
    sortBy: (searchParams.get('sortBy') as any) || 'newest',
    rating: searchParams.get('rating') ? parseFloat(searchParams.get('rating')!) : undefined,
    tags: searchParams.get('tags')?.split(',').filter(Boolean) || [],
    pricingTypes: searchParams.get('pricingTypes')?.split(',').filter(Boolean) || []
  })

  // Custom hook for apps data
  const {
    apps,
    loading,
    error,
    pagination,
    loadMore,
    hasMore,
    refetch
  } = useApps(filters)

  // Update URL when filters change
  const updateURL = useCallback((newFilters: FilterState) => {
    const params = new URLSearchParams()
    
    if (newFilters.category) params.set('category', newFilters.category)
    if (newFilters.search) params.set('search', newFilters.search)
    if (newFilters.sortBy) params.set('sortBy', newFilters.sortBy)
    if (newFilters.rating) params.set('rating', newFilters.rating.toString())
    if (newFilters.tags && newFilters.tags.length > 0) {
      params.set('tags', newFilters.tags.join(','))
    }
    if (newFilters.pricingTypes && newFilters.pricingTypes.length > 0) {
      params.set('pricingTypes', newFilters.pricingTypes.join(','))
    }

    const queryString = params.toString()
    const newURL = queryString ? `/apps?${queryString}` : '/apps'
    
    router.push(newURL, { scroll: false })
  }, [router])

  // Handle filter changes
  const handleFilterChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters)
    updateURL(newFilters)
  }, [updateURL])

  // Handle search
  const handleSearch = useCallback((searchTerm: string) => {
    const newFilters = { ...filters, search: searchTerm }
    handleFilterChange(newFilters)
  }, [filters, handleFilterChange])

  // Handle view mode toggle
  const handleViewToggle = useCallback((mode: 'grid' | 'list') => {
    setViewMode(mode)
  }, [])

  if (error) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">載入失敗</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={refetch}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              重新載入
            </button>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">應用程式目錄</h1>
          <p className="text-gray-600">
            探索優質的編程應用程式，找到適合您需求的解決方案
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <AppSearch
            onSearch={handleSearch}
            initialValue={filters.search}
            placeholder="搜尋應用程式..."
            showAdvanced={true}
          />
        </div>

        {/* Quick Filters */}
        <QuickFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="lg:w-64 flex-shrink-0">
            <AppFilters
              filters={filters}
              onFilterChange={handleFilterChange}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="text-sm text-gray-600">
                  {pagination && (
                    <span>
                      顯示 {((pagination.currentPage - 1) * 12) + 1}-{Math.min(pagination.currentPage * 12, pagination.totalCount)} 
                      ，共 {pagination.totalCount} 個結果
                    </span>
                  )}
                </div>
                
                {/* Pagination Mode Toggle */}
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">顯示模式:</span>
                  <button
                    onClick={() => setPaginationMode('infinite')}
                    className={`px-2 py-1 rounded text-xs ${
                      paginationMode === 'infinite' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    無限滾動
                  </button>
                  <button
                    onClick={() => setPaginationMode('pagination')}
                    className={`px-2 py-1 rounded text-xs ${
                      paginationMode === 'pagination' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    分頁
                  </button>
                </div>
              </div>
              
              <ViewToggle
                viewMode={viewMode}
                onToggle={handleViewToggle}
              />
            </div>

            {/* Apps Grid/List */}
            {loading && apps.length === 0 ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : (
              <AppGrid
                apps={apps}
                viewMode={viewMode}
                loading={loading}
                hasMore={hasMore}
                onLoadMore={loadMore}
                paginationMode={paginationMode}
                pagination={paginationMode === 'pagination' && pagination ? {
                  currentPage: pagination.currentPage,
                  totalPages: pagination.totalPages,
                  onPageChange: (page) => {
                    // Handle page change for pagination mode
                    // This would need to be implemented in useApps hook
                  }
                } : undefined}
              />
            )}

            {/* No Results */}
            {!loading && apps.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">沒有找到應用程式</h3>
                <p className="text-gray-600 mb-4">
                  嘗試調整您的搜尋條件或篩選器
                </p>
                <button
                  onClick={() => handleFilterChange({})}
                  className="px-4 py-2 text-blue-600 hover:text-blue-700"
                >
                  清除所有篩選器
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}