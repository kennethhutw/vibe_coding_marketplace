'use client'

import { useState, useEffect } from 'react'
import { FilterState } from '@/types'

interface Category {
  category: string
  count: number
}

interface Tag {
  tag: string
  count: number
}

interface AppFiltersProps {
  filters: FilterState
  onFilterChange: (filters: FilterState) => void
}

export function AppFilters({ filters, onFilterChange }: AppFiltersProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [popularTags, setPopularTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [priceRange, setPriceRange] = useState({
    min: filters.priceRange?.min || 0,
    max: filters.priceRange?.max || 1000
  })

  // Fetch categories and tags
  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const response = await fetch('/api/apps/categories')
        const data = await response.json()
        
        if (data.success) {
          setCategories(data.data.categories)
          setPopularTags(data.data.tags)
        }
      } catch (error) {
        console.error('Failed to fetch filter data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFilterData()
  }, [])

  const handleCategoryChange = (category: string) => {
    const newCategory = filters.category === category ? undefined : category
    onFilterChange({ ...filters, category: newCategory })
  }

  const handleTagToggle = (tag: string) => {
    const currentTags = filters.tags || []
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag]
    
    onFilterChange({ ...filters, tags: newTags })
  }

  const handleSortChange = (sortBy: string) => {
    onFilterChange({ ...filters, sortBy: sortBy as any })
  }

  const handleRatingChange = (rating: number) => {
    const newRating = filters.rating === rating ? undefined : rating
    onFilterChange({ ...filters, rating: newRating })
  }

  const handlePriceRangeChange = () => {
    onFilterChange({ 
      ...filters, 
      priceRange: { min: priceRange.min, max: priceRange.max }
    })
  }

  const handlePricingTypeChange = (type: string) => {
    const currentTypes = filters.pricingTypes || []
    const newTypes = currentTypes.includes(type)
      ? currentTypes.filter(t => t !== type)
      : [...currentTypes, type]
    
    onFilterChange({ ...filters, pricingTypes: newTypes })
  }

  const clearAllFilters = () => {
    setPriceRange({ min: 0, max: 1000 })
    onFilterChange({})
  }

  const hasActiveFilters = !!(
    filters.category || 
    filters.tags?.length || 
    filters.rating || 
    filters.priceRange
  )

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">篩選器</h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            清除全部
          </button>
        )}
      </div>

      {/* Sort By */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">排序方式</h4>
        <div className="space-y-2">
          {[
            { value: 'newest', label: '最新發布' },
            { value: 'popular', label: '最受歡迎' },
            { value: 'rating', label: '評分最高' },
            { value: 'price', label: '價格由低到高' }
          ].map((option) => (
            <label key={option.value} className="flex items-center">
              <input
                type="radio"
                name="sortBy"
                value={option.value}
                checked={filters.sortBy === option.value}
                onChange={(e) => handleSortChange(e.target.value)}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">類別</h4>
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-4 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {categories.map((cat) => (
              <label key={cat.category} className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.category === cat.category}
                    onChange={() => handleCategoryChange(cat.category)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700 capitalize">
                    {cat.category}
                  </span>
                </div>
                <span className="text-xs text-gray-500">({cat.count})</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Rating Filter */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">評分</h4>
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((rating) => (
            <label key={rating} className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={filters.rating === rating}
                onChange={() => handleRatingChange(rating)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="ml-2 flex items-center">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-4 h-4 ${
                      i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                    }`}
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
                <span className="ml-1 text-sm text-gray-600">以上</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Pricing Type */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">定價類型</h4>
        <div className="space-y-2">
          {[
            { value: 'free', label: '免費' },
            { value: 'paid', label: '付費' },
            { value: 'freemium', label: '免費增值' }
          ].map((option) => (
            <label key={option.value} className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={filters.pricingTypes?.includes(option.value) || false}
                onChange={() => handlePricingTypeChange(option.value)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">價格範圍</h4>
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="最低價"
              value={priceRange.min}
              onChange={(e) => setPriceRange(prev => ({ ...prev, min: Number(e.target.value) }))}
              className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:ring-blue-500 focus:border-blue-500"
            />
            <input
              type="number"
              placeholder="最高價"
              value={priceRange.max}
              onChange={(e) => setPriceRange(prev => ({ ...prev, max: Number(e.target.value) }))}
              className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={handlePriceRangeChange}
            className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
          >
            套用價格篩選
          </button>
        </div>
      </div>

      {/* Popular Tags */}
      <div>
        <h4 className="font-medium text-gray-900 mb-3">熱門標籤</h4>
        {loading ? (
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {popularTags.slice(0, 12).map((tag) => (
              <button
                key={tag.tag}
                onClick={() => handleTagToggle(tag.tag)}
                className={`px-2 py-1 text-xs rounded transition-colors ${
                  filters.tags?.includes(tag.tag)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tag.tag}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}