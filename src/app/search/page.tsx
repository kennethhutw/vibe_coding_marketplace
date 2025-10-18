'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { MainLayout } from '@/components/layout'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { AppCard } from '@/components/features/apps/AppCard'
import { AuctionCard } from '@/components/features/auctions/AuctionCard'
import { CreatorCard } from '@/components/features/creators/CreatorCard'
import { LoadingSpinner } from '@/components/common'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { 
  Search, 
  Filter, 
  Grid, 
  List,
  SortAsc,
  X
} from 'lucide-react'

interface SearchResults {
  apps: any[]
  auctions: any[]
  creators: any[]
  total: number
}

interface SearchFilters {
  query: string
  type: 'all' | 'apps' | 'auctions' | 'creators'
  category: string
  sortBy: string
  priceRange: string
  rating: string
}

export default function SearchPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [results, setResults] = useState<SearchResults>({
    apps: [],
    auctions: [],
    creators: [],
    total: 0
  })
  const [loading, setLoading] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  
  const [filters, setFilters] = useState<SearchFilters>({
    query: searchParams.get('q') || '',
    type: (searchParams.get('type') as any) || 'all',
    category: searchParams.get('category') || '',
    sortBy: searchParams.get('sortBy') || 'relevance',
    priceRange: searchParams.get('priceRange') || '',
    rating: searchParams.get('rating') || ''
  })

  const categories = [
    'Web Development',
    'Mobile Apps',
    'Desktop Software',
    'Games',
    'Productivity',
    'E-commerce',
    'Education',
    'Healthcare',
    'Finance'
  ]

  const sortOptions = [
    { value: 'relevance', label: '相關性' },
    { value: 'newest', label: '最新' },
    { value: 'oldest', label: '最舊' },
    { value: 'rating', label: '評分' },
    { value: 'price_low', label: '價格：低到高' },
    { value: 'price_high', label: '價格：高到低' },
    { value: 'popular', label: '熱門度' }
  ]

  const priceRanges = [
    { value: '', label: '所有價格' },
    { value: 'free', label: '免費' },
    { value: '0-100', label: '$0 - $100' },
    { value: '100-500', label: '$100 - $500' },
    { value: '500-1000', label: '$500 - $1,000' },
    { value: '1000+', label: '$1,000+' }
  ]

  const ratingOptions = [
    { value: '', label: '所有評分' },
    { value: '4+', label: '4星以上' },
    { value: '3+', label: '3星以上' },
    { value: '2+', label: '2星以上' }
  ]

  useEffect(() => {
    if (filters.query) {
      performSearch()
    }
  }, [filters])

  const performSearch = async () => {
    try {
      setLoading(true)
      
      const params = new URLSearchParams()
      if (filters.query) params.append('q', filters.query)
      if (filters.type !== 'all') params.append('type', filters.type)
      if (filters.category) params.append('category', filters.category)
      if (filters.sortBy) params.append('sortBy', filters.sortBy)
      if (filters.priceRange) params.append('priceRange', filters.priceRange)
      if (filters.rating) params.append('rating', filters.rating)

      const response = await fetch(`/api/search?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setResults(data.results)
      } else {
        console.error('Search failed:', data.error)
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateURL = useCallback(() => {
    const params = new URLSearchParams()
    if (filters.query) params.append('q', filters.query)
    if (filters.type !== 'all') params.append('type', filters.type)
    if (filters.category) params.append('category', filters.category)
    if (filters.sortBy !== 'relevance') params.append('sortBy', filters.sortBy)
    if (filters.priceRange) params.append('priceRange', filters.priceRange)
    if (filters.rating) params.append('rating', filters.rating)

    const queryString = params.toString()
    const newURL = queryString ? `/search?${queryString}` : '/search'
    
    router.push(newURL, { scroll: false })
  }, [filters, router])

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    updateURL()
  }

  const clearFilters = () => {
    setFilters({
      query: filters.query,
      type: 'all',
      category: '',
      sortBy: 'relevance',
      priceRange: '',
      rating: ''
    })
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (filters.type !== 'all') count++
    if (filters.category) count++
    if (filters.sortBy !== 'relevance') count++
    if (filters.priceRange) count++
    if (filters.rating) count++
    return count
  }

  const renderResults = () => {
    if (loading) {
      return (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      )
    }

    if (results.total === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Search className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">沒有找到結果</h3>
          <p className="text-gray-600 mb-4">
            嘗試調整您的搜尋條件或使用不同的關鍵字
          </p>
          <Button onClick={clearFilters} variant="outline">
            清除篩選器
          </Button>
        </div>
      )
    }

    return (
      <div className="space-y-8">
        {/* Apps Results */}
        {(filters.type === 'all' || filters.type === 'apps') && results.apps.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                應用程式 ({results.apps.length})
              </h3>
              {filters.type === 'all' && results.apps.length > 6 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleFilterChange('type', 'apps')}
                >
                  查看全部
                </Button>
              )}
            </div>
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {(filters.type === 'all' ? results.apps.slice(0, 6) : results.apps).map((app) => (
                <AppCard
                  key={app._id}
                  app={app}
                  variant={viewMode}
                  showActions={true}
                  showStats={true}
                />
              ))}
            </div>
          </div>
        )}

        {/* Auctions Results */}
        {(filters.type === 'all' || filters.type === 'auctions') && results.auctions.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                拍賣 ({results.auctions.length})
              </h3>
              {filters.type === 'all' && results.auctions.length > 6 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleFilterChange('type', 'auctions')}
                >
                  查看全部
                </Button>
              )}
            </div>
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {(filters.type === 'all' ? results.auctions.slice(0, 6) : results.auctions).map((auction) => (
                <AuctionCard
                  key={auction._id}
                  auction={auction}
                  showBidButton={true}
                  showTimeRemaining={true}
                />
              ))}
            </div>
          </div>
        )}

        {/* Creators Results */}
        {(filters.type === 'all' || filters.type === 'creators') && results.creators.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                創作者 ({results.creators.length})
              </h3>
              {filters.type === 'all' && results.creators.length > 6 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleFilterChange('type', 'creators')}
                >
                  查看全部
                </Button>
              )}
            </div>
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {(filters.type === 'all' ? results.creators.slice(0, 6) : results.creators).map((creator) => (
                <CreatorCard
                  key={creator._id}
                  creator={creator}
                  showStats={true}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        {filters.query && (
          <div className="mb-6">
            <Breadcrumb 
              type="search" 
              data={{ query: filters.query, type: filters.type }} 
            />
          </div>
        )}

        {/* Search Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={filters.query}
                onChange={(e) => handleFilterChange('query', e.target.value)}
                placeholder="搜尋應用程式、拍賣或創作者..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <Button onClick={performSearch}>
              搜尋
            </Button>
          </div>

          {filters.query && (
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  搜尋結果："{filters.query}"
                </h1>
                <p className="text-gray-600">
                  找到 {results.total} 個結果
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Filters and Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            {/* Type Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">類型:</span>
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="all">全部</option>
                <option value="apps">應用程式</option>
                <option value="auctions">拍賣</option>
                <option value="creators">創作者</option>
              </select>
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              篩選器
              {getActiveFiltersCount() > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {getActiveFiltersCount()}
                </Badge>
              )}
            </Button>

            {getActiveFiltersCount() > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="flex items-center gap-2 text-gray-600"
              >
                <X className="w-4 h-4" />
                清除篩選器
              </Button>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* Sort */}
            <div className="flex items-center gap-2">
              <SortAsc className="w-4 h-4 text-gray-500" />
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* View Mode */}
            <div className="flex items-center border border-gray-300 rounded">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  類別
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                >
                  <option value="">所有類別</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  價格範圍
                </label>
                <select
                  value={filters.priceRange}
                  onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                >
                  {priceRanges.map(range => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  評分
                </label>
                <select
                  value={filters.rating}
                  onChange={(e) => handleFilterChange('rating', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                >
                  {ratingOptions.map(rating => (
                    <option key={rating.value} value={rating.value}>
                      {rating.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {renderResults()}
      </div>
    </MainLayout>
  )
}