'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { Auction } from '@/types'

interface UseAuctionsOptions {
  status?: string
  category?: string
  sortBy?: string
  search?: string
  limit?: number
  autoRefresh?: boolean
  refreshInterval?: number
}

interface UseAuctionsReturn {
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
  loading: boolean
  error: string | null
  pagination: {
    page: number
    totalPages: number
    total: number
  }
  refetch: () => Promise<void>
  loadMore: () => Promise<void>
  hasMore: boolean
}

export function useAuctions(options: UseAuctionsOptions = {}): UseAuctionsReturn {
  const {
    status,
    category,
    sortBy = 'endTime',
    search,
    limit = 12,
    autoRefresh = false,
    refreshInterval = 30000
  } = options

  const [auctions, setAuctions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  })

  const buildQueryString = useCallback((page: number = 1) => {
    const params = new URLSearchParams()
    
    params.set('page', page.toString())
    params.set('limit', limit.toString())
    params.set('sortBy', sortBy)
    
    if (status) params.set('status', status)
    if (category) params.set('category', category)
    if (search) params.set('search', search)
    
    return params.toString()
  }, [status, category, sortBy, search, limit])

  const fetchAuctions = useCallback(async (page: number = 1, append: boolean = false) => {
    try {
      if (!append) setLoading(true)
      setError(null)

      const queryString = buildQueryString(page)
      const response = await fetch(`/api/auctions?${queryString}`)
      const data = await response.json()

      if (data.success) {
        const newAuctions = data.data.auctions
        
        if (append) {
          setAuctions(prev => [...prev, ...newAuctions])
        } else {
          setAuctions(newAuctions)
        }
        
        setPagination(data.data.pagination)
      } else {
        setError(data.error?.message || 'Failed to fetch auctions')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch auctions')
    } finally {
      setLoading(false)
    }
  }, [buildQueryString])

  const refetch = useCallback(() => {
    return fetchAuctions(1, false)
  }, [fetchAuctions])

  const loadMore = useCallback(() => {
    if (pagination.page < pagination.totalPages) {
      return fetchAuctions(pagination.page + 1, true)
    }
    return Promise.resolve()
  }, [fetchAuctions, pagination])

  // Initial fetch and dependency changes
  useEffect(() => {
    fetchAuctions(1, false)
  }, [fetchAuctions])

  // Auto refresh
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(() => {
        fetchAuctions(1, false)
      }, refreshInterval)

      return () => clearInterval(interval)
    }
  }, [autoRefresh, refreshInterval, fetchAuctions])

  const hasMore = pagination.page < pagination.totalPages

  return {
    auctions,
    loading,
    error,
    pagination,
    refetch,
    loadMore,
    hasMore
  }
}

interface UseAuctionOptions {
  autoRefresh?: boolean
  refreshInterval?: number
}

interface UseAuctionReturn {
  auction: (Auction & {
    app?: any
    creator?: any
    bids?: any[]
  }) | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  placeBid: (amount: number) => Promise<void>
  bidding: boolean
}

export function useAuction(
  auctionId: string,
  options: UseAuctionOptions = {}
): UseAuctionReturn {
  const { autoRefresh = false, refreshInterval = 30000 } = options
  const { data: session } = useSession()
  
  const [auction, setAuction] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [bidding, setBidding] = useState(false)

  const fetchAuction = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/auctions/${auctionId}`)
      const data = await response.json()

      if (data.success) {
        setAuction(data.data.auction)
      } else {
        setError(data.error?.message || 'Failed to fetch auction')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch auction')
    } finally {
      setLoading(false)
    }
  }, [auctionId])

  const placeBid = useCallback(async (amount: number) => {
    if (!session?.user) {
      throw new Error('Authentication required')
    }

    setBidding(true)
    try {
      const response = await fetch(`/api/auctions/${auctionId}/bids`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ amount })
      })

      const data = await response.json()

      if (data.success) {
        // Update auction with new bid info
        setAuction((prev: any) => ({
          ...prev,
          currentBid: data.data.auction.currentBid,
          bidCount: data.data.auction.bidCount,
          bids: prev.bids ? [data.data.bid, ...prev.bids] : [data.data.bid]
        }))
      } else {
        throw new Error(data.error?.message || 'Failed to place bid')
      }
    } finally {
      setBidding(false)
    }
  }, [auctionId, session])

  const refetch = useCallback(() => {
    return fetchAuction()
  }, [fetchAuction])

  // Initial fetch
  useEffect(() => {
    if (auctionId) {
      fetchAuction()
    }
  }, [auctionId, fetchAuction])

  // Auto refresh
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0 && auctionId) {
      const interval = setInterval(() => {
        fetchAuction()
      }, refreshInterval)

      return () => clearInterval(interval)
    }
  }, [autoRefresh, refreshInterval, auctionId, fetchAuction])

  return {
    auction,
    loading,
    error,
    refetch,
    placeBid,
    bidding
  }
}

// Hook for managing auction creation
interface UseCreateAuctionReturn {
  createAuction: (data: any) => Promise<string>
  loading: boolean
  error: string | null
}

export function useCreateAuction(): UseCreateAuctionReturn {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createAuction = useCallback(async (data: any): Promise<string> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/auctions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })

      const result = await response.json()

      if (result.success) {
        return result.data.auction._id
      } else {
        throw new Error(result.error?.message || 'Failed to create auction')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create auction')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    createAuction,
    loading,
    error
  }
}