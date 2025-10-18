'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/Button'
import { 
  AuctionGrid, 
  AuctionFilters, 
  CreateAuctionForm 
} from '@/components/features/auctions'
import { useAuctions } from '@/hooks/useAuctions'

export default function AuctionsPage() {
  const { data: session } = useSession()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [filters, setFilters] = useState({
    status: 'active',
    sortBy: 'endTime'
  })
  
  const {
    auctions,
    loading,
    error,
    pagination,
    refetch,
    loadMore,
    hasMore
  } = useAuctions({
    ...filters,
    autoRefresh: true,
    refreshInterval: 30000
  })

  console.log("auctions =============",auctions);
  
  const handleBidClick = (auction: any) => {
    // Navigate to auction detail page
    window.location.href = `/auctions/${auction._id}`
  }
  
  const handleCreateSuccess = (auctionId: string) => {
    // Navigate to the created auction
    window.location.href = `/auctions/${auctionId}`
  }
  
  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Auctions</h1>
            <p className="text-gray-600 mt-2">
              Discover and bid on amazing applications
            </p>
          </div>
          
          {session?.user && (
            <Button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Auction
            </Button>
          )}
        </div>
        
        {/* Filters */}
        <div className="mb-8">
          <AuctionFilters
            filters={filters}
            onFilterChange={setFilters}
            categories={[
              'Web Development',
              'Mobile Apps',
              'Desktop Software',
              'Games',
              'Productivity',
              'E-commerce',
              'Education'
            ]}
          />
        </div>
        
        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-700">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={refetch}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        )}
        
        {/* Auction Grid */}
        <AuctionGrid
          auctions={auctions}
          loading={loading}
          variant="grid"
          showBidButton={true}
          onBidClick={handleBidClick}
          onLoadMore={loadMore}
          hasMore={hasMore}
        />
        
        {/* Create Auction Modal */}
        <CreateAuctionForm
          isOpen={showCreateForm}
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleCreateSuccess}
        />
      </div>
    </MainLayout>
  )
}