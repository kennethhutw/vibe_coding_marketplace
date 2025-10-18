'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { App } from '@/types'
import { AppCard } from '@/components/features/apps'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Button, Card, Badge } from '@/components/ui'

interface CreatorPortfolioProps {
  creatorUsername: string
}

interface PortfolioData {
  apps: App[]
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    hasNext: boolean
  }
}

const CATEGORIES = [
  { value: '', label: '全部' },
  { value: 'web', label: '網頁應用' },
  { value: 'mobile', label: '行動應用' },
  { value: 'desktop', label: '桌面應用' },
  { value: 'api', label: 'API 服務' },
  { value: 'tool', label: '開發工具' }
]

const SORT_OPTIONS = [
  { value: 'newest', label: '最新發布' },
  { value: 'popular', label: '最受歡迎' },
  { value: 'rating', label: '評分最高' }
]

export default function CreatorPortfolio({ creatorUsername }: CreatorPortfolioProps) {
  const [data, setData] = useState<PortfolioData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [page, setPage] = useState(1)

  const fetchApps = async (pageNum: number, reset = false) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', pageNum.toString())
      params.set('limit', '12')
      if (selectedCategory) params.set('category', selectedCategory)
      if (sortBy) params.set('sortBy', sortBy)

      const response = await fetch(`/api/creators/${creatorUsername}/apps?${params}`)
      const result = await response.json()

      if (result.success) {
        setData(prev => ({
          apps: reset ? result.data.apps : [...(prev?.apps || []), ...result.data.apps],
          pagination: result.data.pagination
        }))
      }
    } catch (error) {
      console.error('Failed to fetch creator apps:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setPage(1)
    fetchApps(1, true)
  }, [creatorUsername, selectedCategory, sortBy])

  const loadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    fetchApps(nextPage)
  }

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
  }

  const handleSortChange = (sort: string) => {
    setSortBy(sort)
  }

  if (loading && !data) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Portfolio Header */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              作品集
            </h2>
            <p className="text-gray-600">
              共 {data?.pagination.totalItems || 0} 個應用程式
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>

            {/* Sort Filter */}
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Apps Grid */}
      {data?.apps && data.apps.length > 0 ? (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.apps.map((app) => (
              <AppCard key={app._id.toString()} app={app} variant="list" />
            ))}
          </div>

          {/* Load More */}
          {data.pagination.hasNext && (
            <div className="flex justify-center mt-8">
              <Button
                onClick={loadMore}
                disabled={loading}
                variant="outline"
                size="lg"
              >
                {loading ? '載入中...' : '載入更多'}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="text-gray-500 text-lg mb-2">
            {selectedCategory ? '此分類下沒有應用程式' : '尚未發布任何應用程式'}
          </div>
          <p className="text-gray-400">
            {selectedCategory ? '嘗試選擇其他分類' : '期待創作者的第一個作品'}
          </p>
        </Card>
      )}
    </div>
  )
}