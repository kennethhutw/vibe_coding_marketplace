'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Clock, 
  User, 
  Tag, 
  DollarSign,
  Eye,
  Heart,
  Share2,
  AlertCircle
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { 
  AuctionTimer, 
  BidForm, 
  BidHistory, 
  AuctionStatus 
} from '@/components/features/auctions'
import { LoadingSpinner } from '@/components/common'
import { useAuction } from '@/hooks/useAuctions'
import { formatPrice, formatDate } from '@/lib/utils'

export default function AuctionDetailPage() {
  const params = useParams()
  const auctionId = params.id as string
  
  const {
    auction,
    loading,
    error,
    refetch,
    placeBid,
    bidding
  } = useAuction(auctionId, {
    autoRefresh: true,
    refreshInterval: 15000
  })
  
  const [activeTab, setActiveTab] = useState<'details' | 'bids' | 'history'>('details')
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }
  
  if (error || !auction) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h2 className="text-xl font-semibold mb-2">Auction Not Found</h2>
          <p className="text-gray-600 mb-4">
            {error || 'The auction you are looking for does not exist.'}
          </p>
          <Link href="/auctions">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Auctions
            </Button>
          </Link>
        </div>
      </div>
    )
  }
  
  const isActive = auction.status === 'active' && new Date() < new Date(auction.endTime)
  const hasEnded = new Date() >= new Date(auction.endTime)
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb 
            type="auction" 
            data={{ title: auction.title }} 
          />
        </div>

        {/* Back Button */}
        <div className="mb-6">
          <Link href="/auctions">
            <Button variant="ghost" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Auctions
            </Button>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Auction Header */}
            <Card className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl font-bold">{auction.title}</h1>
                    <AuctionStatus status={auction.status} />
                  </div>
                  
                  {auction.app && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Tag className="w-4 h-4" />
                      <Link 
                        href={`/apps/${auction.app._id}`}
                        className="hover:text-blue-600 transition-colors"
                      >
                        {auction.app.title}
                      </Link>
                      <Badge variant="secondary">{auction.app.category}</Badge>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm">
                    <Heart className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              {/* Creator Info */}
              {auction.creator && (
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 relative">
                    {auction.creator.avatar ? (
                      <Image
                        src={auction.creator.avatar}
                        alt={auction.creator.displayName}
                        fill
                        className="object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{auction.creator.displayName}</p>
                    <p className="text-sm text-gray-600">@{auction.creator.username}</p>
                  </div>
                </div>
              )}
              
              {/* Timer */}
              {isActive && !hasEnded && (
                <div className="mb-4">
                  <AuctionTimer 
                    endTime={new Date(auction.endTime)}
                    showLabel
                    onTimeUp={refetch}
                  />
                </div>
              )}
              
              {hasEnded && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 font-medium">This auction has ended</p>
                  {auction.winner && (
                    <p className="text-sm text-red-600 mt-1">
                      Won by {auction.winner.displayName || auction.winner.username}
                    </p>
                  )}
                </div>
              )}
              
              {/* Description */}
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{auction.description}</p>
              </div>
            </Card>
            
            {/* Tabs */}
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8">
                {[
                  { id: 'details', label: 'App Details' },
                  { id: 'bids', label: `Bids (${auction.bidCount})` },
                  { id: 'history', label: 'History' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
            
            {/* Tab Content */}
            <div>
              {activeTab === 'details' && auction.app && (
                <Card className="p-6">
                  <div className="space-y-4">
                    {auction.app.description && (
                      <div>
                        <h4 className="font-semibold mb-2">About the App</h4>
                        <p className="text-gray-700">{auction.app.description}</p>
                      </div>
                    )}
                    
                    {auction.app.techStack && (
                      <div>
                        <h4 className="font-semibold mb-2">Tech Stack</h4>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(auction.app.techStack).map(([category, technologies]) => 
                            technologies?.map((tech: string) => (
                              <Badge key={tech} variant="secondary">
                                {tech}
                              </Badge>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                    
                    {auction.app.features && (
                      <div>
                        <h4 className="font-semibold mb-2">Features</h4>
                        <ul className="list-disc list-inside space-y-1 text-gray-700">
                          {auction.app.features.map((feature: string, index: number) => (
                            <li key={index}>{feature}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>
              )}
              
              {activeTab === 'bids' && (
                <BidHistory
                  auctionId={auctionId}
                  currentBid={auction.currentBid}
                  bidCount={auction.bidCount}
                />
              )}
              
              {activeTab === 'history' && (
                <Card className="p-6">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created</span>
                      <span>{formatDate(auction.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Start Time</span>
                      <span>{formatDate(auction.startTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">End Time</span>
                      <span>{formatDate(auction.endTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Starting Price</span>
                      <span>{formatPrice(auction.startingPrice)}</span>
                    </div>
                    {auction.reservePrice && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Reserve Price</span>
                        <span>{formatPrice(auction.reservePrice)}</span>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Bid Form */}
            <BidForm
              auction={auction}
              onBidSubmit={placeBid}
              disabled={bidding}
            />
            
            {/* Auction Stats */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Auction Stats</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Current Bid</span>
                  <span className="font-medium text-green-600">
                    {formatPrice(auction.currentBid || auction.startingPrice)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Bids</span>
                  <span className="font-medium">{auction.bidCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Starting Price</span>
                  <span>{formatPrice(auction.startingPrice)}</span>
                </div>
                {auction.reservePrice && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Reserve Price</span>
                    <span>{formatPrice(auction.reservePrice)}</span>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}