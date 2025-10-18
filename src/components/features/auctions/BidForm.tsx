'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { DollarSign, Gavel, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Auction } from '@/types'
import { formatPrice } from '@/lib/utils'

interface BidFormProps {
  auction: Auction
  onBidSubmit: (amount: number) => Promise<void>
  disabled?: boolean
  className?: string
}

export default function BidForm({
  auction,
  onBidSubmit,
  disabled = false,
  className = ''
}: BidFormProps) {
  const { data: session } = useSession()
  const [bidAmount, setBidAmount] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  
  const minimumBid = Math.max((auction.currentBid || 0) + 1, auction.startingPrice)
  const isActive = auction.status === 'active' && new Date() < new Date(auction.endTime)
  const canBid = session && isActive && !disabled
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!canBid) return
    
    const amount = parseFloat(bidAmount)
    
    // Validation
    if (isNaN(amount) || amount < minimumBid) {
      setError(`Bid must be at least ${formatPrice(minimumBid)}`)
      return
    }
    
    setIsSubmitting(true)
    setError('')
    
    try {
      await onBidSubmit(amount)
      setBidAmount('')
      
      // Show success message briefly
      const successMessage = `Bid of ${formatPrice(amount)} placed successfully!`
      setError('')
      
      // You could add a success state here if needed
      console.log(successMessage)
      
    } catch (err: any) {
      setError(err.message || 'Failed to place bid')
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setBidAmount(value)
    
    // Clear error when user starts typing
    if (error) {
      setError('')
    }
  }
  
  const setQuickBid = (amount: number) => {
    setBidAmount(amount.toString())
    setError('')
  }
  
  if (!session) {
    return (
      <Card className={`p-4 ${className}`}>
        <div className="text-center">
          <Gavel className="w-8 h-8 mx-auto mb-2 text-gray-400" />
          <p className="text-gray-600 mb-3">Sign in to place bids</p>
          <Button variant="outline" className="w-full">
            Sign In
          </Button>
        </div>
      </Card>
    )
  }
  
  if (!isActive) {
    return (
      <Card className={`p-4 ${className}`}>
        <div className="text-center">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
          <p className="text-gray-600">
            {auction.status === 'ended' ? 'Auction has ended' : 'Auction is not active'}
          </p>
        </div>
      </Card>
    )
  }
  
  return (
    <Card className={`p-4 ${className}`}>
      <div className="mb-4">
        <h3 className="font-semibold text-lg mb-2">Place Your Bid</h3>
        
        {/* Current Bid Info */}
        <div className="bg-gray-50 rounded-lg p-3 mb-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-gray-600">Current Bid</span>
            <span className="text-sm text-gray-600">{auction.bidCount} bids</span>
          </div>
          <div className="text-xl font-bold text-green-600">
            {formatPrice(auction.currentBid || auction.startingPrice)}
          </div>
          <div className="text-sm text-gray-500 mt-1">
            Minimum bid: {formatPrice(minimumBid)}
          </div>
        </div>
        
        {/* Quick Bid Buttons */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {[minimumBid, minimumBid + 5, minimumBid + 10].map((amount) => (
            <Button
              key={amount}
              variant="outline"
              size="sm"
              onClick={() => setQuickBid(amount)}
              disabled={disabled || isSubmitting}
            >
              {formatPrice(amount)}
            </Button>
          ))}
        </div>
      </div>
      
      {/* Bid Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="number"
              value={bidAmount}
              onChange={handleAmountChange}
              placeholder={`Min ${minimumBid}`}
              min={minimumBid}
              step="1"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={disabled || isSubmitting}
            />
          </div>
          
          {error && (
            <div className="flex items-center gap-2 mt-2 text-sm text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </div>
        
        <Button
          type="submit"
          className="w-full"
          disabled={disabled || isSubmitting || !bidAmount}
          loading={isSubmitting}
        >
          <Gavel className="w-4 h-4 mr-2" />
          {isSubmitting ? 'Placing Bid...' : 'Place Bid'}
        </Button>
      </form>
      
      {/* Reserve Price Info */}
      {auction.reservePrice && (
        <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm">
          <div className="flex items-center gap-1 text-yellow-700">
            <AlertCircle className="w-4 h-4" />
            <span className="font-medium">Reserve Price</span>
          </div>
          <p className="text-yellow-600 mt-1">
            This auction has a reserve price of {formatPrice(auction.reservePrice)}
          </p>
        </div>
      )}
    </Card>
  )
}