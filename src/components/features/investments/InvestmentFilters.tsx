'use client';

import { Select } from '@/components/ui/select';

interface Filters {
  category: string;
  sort: string;
  status: string;
}

interface InvestmentFiltersProps {
  filters: Filters;
  onFilterChange: (filters: Partial<Filters>) => void;
}

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'web-app', label: 'Web Applications' },
  { value: 'mobile-app', label: 'Mobile Apps' },
  { value: 'desktop-app', label: 'Desktop Applications' },
  { value: 'api-service', label: 'API Services' },
  { value: 'developer-tool', label: 'Developer Tools' },
  { value: 'game', label: 'Games' },
  { value: 'ai-ml', label: 'AI/ML' },
  { value: 'blockchain', label: 'Blockchain' },
  { value: 'iot', label: 'IoT' },
  { value: 'other', label: 'Other' }
];

const SORT_OPTIONS = [
  { value: 'trending', label: 'Trending' },
  { value: 'newest', label: 'Newest' },
  { value: 'ending_soon', label: 'Ending Soon' },
  { value: 'most_funded', label: 'Most Funded' }
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'funded', label: 'Successfully Funded' },
  { value: 'expired', label: 'Expired' }
];

export function InvestmentFilters({ filters, onFilterChange }: InvestmentFiltersProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <Select
            value={filters.category}
            onValueChange={(value) => onFilterChange({ category: value })}
          >
            {CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </Select>
        </div>

        {/* Sort Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sort By
          </label>
          <Select
            value={filters.sort}
            onValueChange={(value) => onFilterChange({ sort: value })}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <Select
            value={filters.status}
            onValueChange={(value) => onFilterChange({ status: value })}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onFilterChange({ sort: 'ending_soon', status: 'active' })}
            className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-full hover:bg-red-200 transition-colors"
          >
            🔥 Ending Soon
          </button>
          <button
            onClick={() => onFilterChange({ sort: 'newest', status: 'active' })}
            className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
          >
            ✨ New Campaigns
          </button>
          <button
            onClick={() => onFilterChange({ sort: 'most_funded', status: 'active' })}
            className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-full hover:bg-green-200 transition-colors"
          >
            💰 Most Funded
          </button>
          <button
            onClick={() => onFilterChange({ status: 'funded' })}
            className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors"
          >
            🎉 Success Stories
          </button>
        </div>
      </div>
    </div>
  );
}