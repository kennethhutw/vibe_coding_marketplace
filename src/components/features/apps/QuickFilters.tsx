'use client'

import { FilterState } from '@/types'

interface QuickFiltersProps {
  filters: FilterState
  onFilterChange: (filters: FilterState) => void
}

export function QuickFilters({ filters, onFilterChange }: QuickFiltersProps) {
  const quickFilters = [
    {
      key: 'free',
      label: '免費',
      active: filters.pricingTypes?.includes('free') || false,
      onClick: () => {
        const currentTypes = filters.pricingTypes || []
        const newTypes = currentTypes.includes('free')
          ? currentTypes.filter(t => t !== 'free')
          : [...currentTypes, 'free']
        onFilterChange({ ...filters, pricingTypes: newTypes })
      }
    },
    {
      key: 'popular',
      label: '熱門',
      active: filters.sortBy === 'popular',
      onClick: () => {
        onFilterChange({ 
          ...filters, 
          sortBy: filters.sortBy === 'popular' ? 'newest' : 'popular' 
        })
      }
    },
    {
      key: 'highRated',
      label: '高評分',
      active: filters.rating === 4,
      onClick: () => {
        onFilterChange({ 
          ...filters, 
          rating: filters.rating === 4 ? undefined : 4 
        })
      }
    },
    {
      key: 'newest',
      label: '最新',
      active: filters.sortBy === 'newest',
      onClick: () => {
        onFilterChange({ 
          ...filters, 
          sortBy: filters.sortBy === 'newest' ? 'popular' : 'newest' 
        })
      }
    }
  ]

  const popularCategories = [
    { key: 'web-development', label: 'Web 開發' },
    { key: 'mobile-app', label: '移動應用' },
    { key: 'desktop-app', label: '桌面應用' },
    { key: 'api-tool', label: 'API 工具' },
    { key: 'productivity', label: '生產力工具' }
  ]

  return (
    <div className="bg-white border-b border-gray-200 py-4">
      <div className="container mx-auto px-4">
        {/* Quick Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-sm font-medium text-gray-700 mr-2">快速篩選:</span>
          {quickFilters.map((filter) => (
            <button
              key={filter.key}
              onClick={filter.onClick}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                filter.active
                  ? 'bg-blue-100 text-blue-700 border border-blue-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Popular Categories */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-gray-700 mr-2">熱門類別:</span>
          {popularCategories.map((category) => (
            <button
              key={category.key}
              onClick={() => {
                const newCategory = filters.category === category.key ? undefined : category.key
                onFilterChange({ ...filters, category: newCategory })
              }}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${
                filters.category === category.key
                  ? 'bg-green-100 text-green-700 border border-green-200'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}