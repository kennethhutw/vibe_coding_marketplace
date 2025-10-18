'use client'

import { useState } from 'react'
import AuctionCard from './AuctionCard'
import { LoadingSpinner } from '@/components/common'
import { Auction } from '@/types'

interface AuctionGridProps {
  auctions: (Auction & {
    app?: {
      title: string
      category: string
      media: { logo: string }
    }
    creator?: {
      username: string
      displayName: string
      avatar?: string
    }
  })[]
  loading?: boolean
  variant?: 'grid' | 'list'
  showBidButton?: boolean
  onBidClick?: (auction: Auction) => void
  onLoadMore?: () => void
  hasMore?: boolean
  className?: string
}

export default function AuctionGrid({
  auctions,
  loading = false,
  variant = 'grid',
  showBidButton = true,
  onBidClick,
  onLoadMore,
  hasMore = false,
  className = ''
}: AuctionGridProps) {
  const [loadingMore, setLoadingMore] = useState(false)
  
  const handleLoadMore = async () => {
    if (onLoadMore && !loadingMore) {
      setLoadingMore(true)
      try {
        await onLoadMore()
      } finally {
        setLoadingMore(false)
      }
    }
  }
  
  if (loading && auctions.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }
  
  if (auctions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <svg
            className="w-16 h-16 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No auctions found</h3>
        <p className="text-gray-500">
          There are no auctions matching your criteria at the moment.
        </p>
      </div>
    )
  }
  
  return (
    <div className={className}>
      {/* Auction Grid/List */}
      <div className={
        variant === 'grid'
          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
          : 'space-y-4'
      }>
        {auctions.map((auction) => (
          <AuctionCard
            key={auction._id.toString()}
            auction={auction}
            variant={variant}
            showBidButton={showBidButton}
            onBidClick={onBidClick}
          />
        ))}
      </div>
      
      {/* Load More Button */}
      {hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="px-6 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loadingMore ? (
              <div className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                <span>Loading...</span>
              </div>
            ) : (
              'Load More Auctions'
            )}
          </button>
        </div>
      )}
      
      {/* Loading Overlay */}
      {loading && auctions.length > 0 && (
        <div className="flex justify-center py-4">
          <LoadingSpinner size="md" />
        </div>
      )}
    </div>
  )
}