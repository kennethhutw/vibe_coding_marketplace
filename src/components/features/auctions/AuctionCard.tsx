'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Clock, Gavel, User, DollarSign } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import AuctionTimer from './AuctionTimer'
import AuctionStatus from './AuctionStatus'
import { Auction } from '@/types'
import { formatPrice, formatTimeRemaining } from '@/lib/utils'

interface AuctionCardProps {
  auction: Auction & {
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
  }
  variant?: 'grid' | 'list'
  showBidButton?: boolean
  onBidClick?: (auction: Auction) => void
}

export default function AuctionCard({
  auction,
  variant = 'grid',
  showBidButton = true,
  onBidClick
}: AuctionCardProps) {
  const [imageError, setImageError] = useState(false)
  
  const isActive = auction.status === 'active' && new Date() < new Date(auction.endTime)
  const timeRemaining = new Date(auction.endTime).getTime() - new Date().getTime()
  const hasEnded = timeRemaining <= 0
  
  const handleBidClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (onBidClick) {
      onBidClick(auction)
    }
  }
  
  if (variant === 'list') {
    return (
      <Card className="p-4 hover:shadow-md transition-shadow">
        <Link href={`/auctions/${auction._id}`} className="block">
          <div className="flex items-center gap-4">
            {/* App Logo */}
            <div className="flex-shrink-0 w-16 h-16 relative">
              {auction.app?.media?.logo && !imageError ? (
                <Image
                  src={auction.app.media.logo}
                  alt={auction.app.title || 'App logo'}
                  fill
                  className="object-cover rounded-lg"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                  <Gavel className="w-6 h-6 text-gray-400" />
                </div>
              )}
            </div>
            
            {/* Auction Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg truncate">{auction.title}</h3>
                  <p className="text-sm text-gray-600 truncate">{auction.app?.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary">{auction.app?.category}</Badge>
                    <AuctionStatus status={auction.status} />
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold text-green-600">
                    {formatPrice(auction.currentBid || auction.startingPrice)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {auction.bidCount} bids
                  </div>
                </div>
              </div>
              
              {/* Timer and Actions */}
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-4">
                  {isActive && !hasEnded && (
                    <AuctionTimer 
                      endTime={new Date(auction.endTime)}
                      compact
                    />
                  )}
                  {hasEnded && (
                    <span className="text-sm text-red-500 font-medium">Ended</span>
                  )}
                </div>
                
                {showBidButton && isActive && !hasEnded && (
                  <Button 
                    size="sm" 
                    onClick={handleBidClick}
                    className="ml-auto"
                  >
                    Place Bid
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Link>
      </Card>
    )
  }
  
  // Grid variant
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <Link href={`/auctions/${auction._id}`} className="block">
        {/* App Logo */}
        <div className="aspect-square relative bg-gray-100">
          {auction.app?.media?.logo && !imageError ? (
            <Image
              src={auction.app.media.logo}
              alt={auction.app.title || 'App logo'}
              fill
              className="object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Gavel className="w-12 h-12 text-gray-400" />
            </div>
          )}
          
          {/* Status Badge */}
          <div className="absolute top-2 right-2">
            <AuctionStatus status={auction.status} />
          </div>
        </div>
        
        <div className="p-4">
          {/* Title and App */}
          <div className="mb-3">
            <h3 className="font-semibold text-lg line-clamp-2 mb-1">
              {auction.title}
            </h3>
            <p className="text-sm text-gray-600 truncate">
              {auction.app?.title}
            </p>
            <Badge variant="secondary" className="mt-1">
              {auction.app?.category}
            </Badge>
          </div>
          
          {/* Current Bid */}
          <div className="mb-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Current Bid</span>
              <span className="text-sm text-gray-500">{auction.bidCount} bids</span>
            </div>
            <div className="text-xl font-bold text-green-600">
              {formatPrice(auction.currentBid || auction.startingPrice)}
            </div>
          </div>
          
          {/* Timer */}
          {isActive && !hasEnded && (
            <div className="mb-3">
              <AuctionTimer 
                endTime={new Date(auction.endTime)}
                showLabel
              />
            </div>
          )}
          
          {hasEnded && (
            <div className="mb-3 text-center">
              <span className="text-sm text-red-500 font-medium">Auction Ended</span>
            </div>
          )}
          
          {/* Creator */}
          <div className="flex items-center gap-2 mb-3 text-sm text-gray-600">
            <User className="w-4 h-4" />
            <span>by {auction.creator?.displayName || auction.creator?.username}</span>
          </div>
          
          {/* Bid Button */}
          {showBidButton && isActive && !hasEnded && (
            <Button 
              className="w-full" 
              onClick={handleBidClick}
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Place Bid
            </Button>
          )}
        </div>
      </Link>
    </Card>
  )
}