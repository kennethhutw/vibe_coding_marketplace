'use client';

import { useState, useEffect } from 'react';
import { FundingCampaignCard } from './FundingCampaignCard';
import { InvestmentFilters } from './InvestmentFilters';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/Button';

interface FundingCampaign {
  _id: string;
  title: string;
  description: string;
  fundingGoal: number;
  currentFunding: number;
  fundingProgress: number;
  daysRemaining: number;
  totalBackers: number;
  category: string;
  status: string;
  app: {
    _id: string;
    title: string;
    description: string;
    media: {
      logo: string;
      screenshots: string[];
    };
  };
  creator: {
    _id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
  rewards: Array<{
    tier: string;
    title: string;
    description: string;
    minimumAmount: number;
    currentBackers: number;
    maxBackers?: number;
  }>;
  createdAt: string;
}

interface Filters {
  category: string;
  sort: string;
  status: string;
}

export function InvestmentOpportunities() {
  const [campaigns, setCampaigns] = useState<FundingCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    category: '',
    sort: 'trending',
    status: 'active'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  const fetchCampaigns = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
        sort: filters.sort,
        status: filters.status,
        ...(filters.category && { category: filters.category })
      });

      const response = await fetch(`/api/funding-campaigns?${params}`);
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch campaigns');
      }

      setCampaigns(result.data.campaigns);
      setPagination(result.data.pagination);
      setError(null);
    } catch (err) {
      console.error('Error fetching campaigns:', err);
      setError(err instanceof Error ? err.message : 'Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns(1);
  }, [filters]);

  const handleFilterChange = (newFilters: Partial<Filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleLoadMore = () => {
    if (pagination.page < pagination.pages) {
      fetchCampaigns(pagination.page + 1);
    }
  };

  if (loading && campaigns.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error && campaigns.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">{error}</div>
        <Button onClick={() => fetchCampaigns(1)}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Filters */}
      <InvestmentFilters
        filters={filters}
        onFilterChange={handleFilterChange}
      />

      {/* Stats */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{pagination.total}</div>
            <div className="text-sm text-gray-600">Active Campaigns</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              ${campaigns.reduce((sum, c) => sum + c.currentFunding, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Raised</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">
              {campaigns.reduce((sum, c) => sum + c.totalBackers, 0)}
            </div>
            <div className="text-sm text-gray-600">Total Backers</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">
              {Math.round(campaigns.reduce((sum, c) => sum + c.fundingProgress, 0) / campaigns.length || 0)}%
            </div>
            <div className="text-sm text-gray-600">Avg. Progress</div>
          </div>
        </div>
      </div>

      {/* Campaigns Grid */}
      {campaigns.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">No campaigns found matching your criteria</div>
          <Button onClick={() => setFilters({ category: '', sort: 'trending', status: 'active' })}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign) => (
              <FundingCampaignCard
                key={campaign._id}
                campaign={campaign}
              />
            ))}
          </div>

          {/* Load More */}
          {pagination.page < pagination.pages && (
            <div className="text-center">
              <Button
                onClick={handleLoadMore}
                disabled={loading}
                variant="outline"
                size="lg"
              >
                {loading ? 'Loading...' : 'Load More Campaigns'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}