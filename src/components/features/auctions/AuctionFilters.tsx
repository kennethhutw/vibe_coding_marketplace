'use client'

import { useState } from 'react'
import { Search, Filter, X, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

interface AuctionFiltersProps {
  filters: {
    status?: string
    category?: string
    sortBy?: string
    search?: string
    priceRange?: {
      min: number
      max: number
    }
  }
  onFilterChange: (filters: any) => void
  categories?: string[]
  className?: string
}

export default function AuctionFilters({
  filters,
  onFilterChange,
  categories = [],
  className = ''
}: AuctionFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [searchValue, setSearchValue] = useState(filters.search || '')
  
  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'pending', label: 'Pending' },
    { value: 'ended', label: 'Ended' }
  ]
  
  const sortOptions = [
    { value: 'endTime', label: 'Ending Soon' },
    { value: 'currentBid', label: 'Highest Bid' },
    { value: 'newest', label: 'Newest' },
    { value: 'popular', label: 'Most Bids' }
  ]
  
  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value }
    if (value === '' || value === null || value === undefined) {
      delete newFilters[key]
    }
    onFilterChange(newFilters)
  }
  
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleFilterChange('search', searchValue.trim() || undefined)
  }
  
  const clearAllFilters = () => {
    setSearchValue('')
    onFilterChange({})
  }
  
  const getActiveFilterCount = () => {
    let count = 0
    if (filters.status) count++
    if (filters.category) count++
    if (filters.search) count++
    if (filters.priceRange) count++
    return count
  }
  
  const activeFilterCount = getActiveFilterCount()
  
  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search auctions..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </form>
      
      {/* Quick Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        {/* Status Filter */}
        <select
          value={filters.status || ''}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        
        {/* Category Filter */}
        {categories.length > 0 && (
          <select
            value={filters.category || ''}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        )}
        
        {/* Sort Filter */}
        <select
          value={filters.sortBy || 'endTime'}
          onChange={(e) => handleFilterChange('sortBy', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        
        {/* Advanced Filters Toggle */}
        <Button
          variant="outline"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          Advanced
          <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          {activeFilterCount > 0 && (
            <Badge variant="default" className="ml-1">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </div>
      
      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="border-t border-gray-200 pt-4 space-y-4">
          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price Range
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                placeholder="Min"
                value={filters.priceRange?.min || ''}
                onChange={(e) => {
                  const min = e.target.value ? parseInt(e.target.value) : undefined
                  const max = filters.priceRange?.max
                  handleFilterChange('priceRange', min || max ? { min, max } : undefined)
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="text-gray-500">to</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.priceRange?.max || ''}
                onChange={(e) => {
                  const max = e.target.value ? parseInt(e.target.value) : undefined
                  const min = filters.priceRange?.min
                  handleFilterChange('priceRange', min || max ? { min, max } : undefined)
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      )}
      
      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200">
          <span className="text-sm text-gray-600">Active filters:</span>
          
          {filters.status && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Status: {statusOptions.find(o => o.value === filters.status)?.label}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => handleFilterChange('status', undefined)}
              />
            </Badge>
          )}
          
          {filters.category && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Category: {filters.category}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => handleFilterChange('category', undefined)}
              />
            </Badge>
          )}
          
          {filters.search && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Search: "{filters.search}"
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => {
                  setSearchValue('')
                  handleFilterChange('search', undefined)
                }}
              />
            </Badge>
          )}
          
          {filters.priceRange && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Price: ${filters.priceRange.min || 0} - ${filters.priceRange.max || '∞'}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => handleFilterChange('priceRange', undefined)}
              />
            </Badge>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-red-600 hover:text-red-700"
          >
            Clear All
          </Button>
        </div>
      )}
    </div>
  )
}