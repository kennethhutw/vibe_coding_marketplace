'use client'

import { useEffect, useRef, useCallback } from 'react'
import { App } from '@/types'
import { AppCard } from './AppCard'
import { LoadingSpinner, Pagination } from '@/components/common'

interface AppGridProps {
  apps: App[]
  viewMode: 'grid' | 'list'
  loading?: boolean
  hasMore?: boolean
  onLoadMore?: () => void
  paginationMode?: 'infinite' | 'pagination'
  pagination?: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
  }
}

export function AppGrid({ 
  apps, 
  viewMode, 
  loading = false, 
  hasMore = false, 
  onLoadMore,
  paginationMode = 'infinite',
  pagination
}: AppGridProps) {
  const observerRef = useRef<IntersectionObserver | null>(null)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  // Infinite scroll implementation
  const handleObserver = useCallback((entries: IntersectionObserverEntry[]) => {
    const [target] = entries
    if (target.isIntersecting && hasMore && !loading && onLoadMore) {
      onLoadMore()
    }
  }, [hasMore, loading, onLoadMore])

  useEffect(() => {
    const element = loadMoreRef.current
    if (!element || !onLoadMore) return

    observerRef.current = new IntersectionObserver(handleObserver, {
      threshold: 0.1,
      rootMargin: '100px'
    })

    observerRef.current.observe(element)

    return () => {
      if (observerRef.current && element) {
        observerRef.current.unobserve(element)
      }
    }
  }, [handleObserver, onLoadMore])

  if (apps.length === 0 && !loading) {
    return null
  }

  const gridClasses = viewMode === 'grid' 
    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
    : 'space-y-4'

  return (
    <div>
      <div className={gridClasses}>
        {apps.map((app) => (
          <AppCard
            key={app._id.toString()}
            app={app}
            variant={viewMode}
          />
        ))}
      </div>

      {/* Pagination or Infinite Scroll */}
      {paginationMode === 'infinite' && onLoadMore && (
        <div
          ref={loadMoreRef}
          className="flex justify-center py-8"
        >
          {loading && <LoadingSpinner />}
          {!loading && hasMore && (
            <button
              onClick={onLoadMore}
              className="px-6 py-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              載入更多
            </button>
          )}
          {!hasMore && apps.length > 0 && (
            <p className="text-gray-500 text-sm">已顯示所有結果</p>
          )}
        </div>
      )}

      {paginationMode === 'pagination' && pagination && (
        <div className="flex justify-center py-8">
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={pagination.onPageChange}
          />
        </div>
      )}
    </div>
  )
}