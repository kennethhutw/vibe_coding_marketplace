import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import { Auction } from '@/types'

// Define populated auction types
type PopulatedAuction = Auction & {
  app?: { title: string; category: string; media: { logo: string } }
  creator?: { username: string; displayName: string; avatar?: string }
}

type DetailedAuction = Auction & {
  app?: any
  creator?: any
  bids?: any[]
}

interface AuctionState {
  // Current auctions data
  auctions: PopulatedAuction[]
  
  // Current auction being viewed
  currentAuction: DetailedAuction | null
  
  // Loading states
  loading: boolean
  bidding: boolean
  creating: boolean
  
  // Error states
  error: string | null
  bidError: string | null
  
  // Filters and pagination
  filters: {
    status?: string
    category?: string
    sortBy?: string
    search?: string
  }
  pagination: {
    page: number
    totalPages: number
    total: number
    hasMore: boolean
  }
  
  // Real-time updates
  liveUpdates: {
    enabled: boolean
    lastUpdate: Date | null
    connectionStatus: 'connected' | 'disconnected' | 'connecting'
  }
  
  // User's auction activity
  userActivity: {
    created: PopulatedAuction[]
    bidding: PopulatedAuction[]
    won: PopulatedAuction[]
    watching: PopulatedAuction[]
  }
  
  // Actions
  setAuctions: (auctions: PopulatedAuction[]) => void
  addAuction: (auction: PopulatedAuction) => void
  updateAuction: (auctionId: string, updates: Partial<PopulatedAuction>) => void
  removeAuction: (auctionId: string) => void
  
  setCurrentAuction: (auction: DetailedAuction) => void
  clearCurrentAuction: () => void
  
  setLoading: (loading: boolean) => void
  setBidding: (bidding: boolean) => void
  setCreating: (creating: boolean) => void
  
  setError: (error: string | null) => void
  setBidError: (error: string | null) => void
  
  setFilters: (filters: Partial<typeof filters>) => void
  setPagination: (pagination: Partial<typeof pagination>) => void
  
  // Auction operations
  placeBid: (auctionId: string, amount: number) => Promise<void>
  createAuction: (data: any) => Promise<string>
  cancelAuction: (auctionId: string) => Promise<void>
  
  // Real-time operations
  enableLiveUpdates: () => void
  disableLiveUpdates: () => void
  updateConnectionStatus: (status: 'connected' | 'disconnected' | 'connecting') => void
  
  // Data fetching
  fetchAuctions: (options?: any) => Promise<void>
  fetchAuction: (auctionId: string) => Promise<void>
  fetchUserActivity: () => Promise<void>
  
  // Utility functions
  getAuctionById: (auctionId: string) => PopulatedAuction | undefined
  getActiveAuctions: () => PopulatedAuction[]
  getEndingSoonAuctions: () => PopulatedAuction[]
  getUserBidHistory: (auctionId: string) => any[]
}

export const useAuctionStore = create<AuctionState>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      // Initial state
      auctions: [],
      currentAuction: null,
      loading: false,
      bidding: false,
      creating: false,
      error: null,
      bidError: null,
      filters: {
        status: 'active',
        sortBy: 'endTime'
      },
      pagination: {
        page: 1,
        totalPages: 1,
        total: 0,
        hasMore: false
      },
      liveUpdates: {
        enabled: false,
        lastUpdate: null,
        connectionStatus: 'disconnected'
      },
      userActivity: {
        created: [],
        bidding: [],
        won: [],
        watching: []
      },
      
      // Basic setters
      setAuctions: (auctions) => set({ auctions }),
      addAuction: (auction) => set((state) => ({
        auctions: [auction, ...state.auctions]
      })),
      updateAuction: (auctionId, updates) => set((state) => ({
        auctions: state.auctions.map(auction =>
          auction._id.toString() === auctionId
            ? { ...auction, ...updates }
            : auction
        ),
        currentAuction: state.currentAuction?._id.toString() === auctionId
          ? { ...state.currentAuction, ...updates }
          : state.currentAuction
      })),
      removeAuction: (auctionId) => set((state) => ({
        auctions: state.auctions.filter(auction => 
          auction._id.toString() !== auctionId
        )
      })),
      
      setCurrentAuction: (auction) => set({ currentAuction: auction }),
      clearCurrentAuction: () => set({ currentAuction: null }),
      
      setLoading: (loading) => set({ loading }),
      setBidding: (bidding) => set({ bidding }),
      setCreating: (creating) => set({ creating }),
      
      setError: (error) => set({ error }),
      setBidError: (bidError) => set({ bidError }),
      
      setFilters: (newFilters) => set((state) => ({
        filters: { ...state.filters, ...newFilters }
      })),
      setPagination: (newPagination) => set((state) => ({
        pagination: { ...state.pagination, ...newPagination }
      })),
      
      // Auction operations
      placeBid: async (auctionId, amount) => {
        set({ bidding: true, bidError: null })
        
        try {
          const response = await fetch(`/api/auctions/${auctionId}/bids`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount })
          })
          
          const data = await response.json()
          
          if (data.success) {
            // Update auction with new bid info
            get().updateAuction(auctionId, {
              currentBid: data.data.auction.currentBid,
              bidCount: data.data.auction.bidCount
            })
            
            // Update current auction if it's the same one
            const currentAuction = get().currentAuction
            if (currentAuction && currentAuction._id.toString() === auctionId) {
              set({
                currentAuction: {
                  ...currentAuction,
                  currentBid: data.data.auction.currentBid,
                  bidCount: data.data.auction.bidCount,
                  bids: currentAuction.bids 
                    ? [data.data.bid, ...currentAuction.bids]
                    : [data.data.bid]
                }
              })
            }
          } else {
            throw new Error(data.error?.message || 'Failed to place bid')
          }
        } catch (error: any) {
          set({ bidError: error.message })
          throw error
        } finally {
          set({ bidding: false })
        }
      },
      
      createAuction: async (data) => {
        set({ creating: true, error: null })
        
        try {
          const response = await fetch('/api/auctions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          })
          
          const result = await response.json()
          
          if (result.success) {
            get().addAuction(result.data.auction)
            return result.data.auction._id
          } else {
            throw new Error(result.error?.message || 'Failed to create auction')
          }
        } catch (error: any) {
          set({ error: error.message })
          throw error
        } finally {
          set({ creating: false })
        }
      },
      
      cancelAuction: async (auctionId) => {
        try {
          const response = await fetch(`/api/auctions/${auctionId}`, {
            method: 'DELETE'
          })
          
          const data = await response.json()
          
          if (data.success) {
            get().updateAuction(auctionId, { status: 'cancelled' })
          } else {
            throw new Error(data.error?.message || 'Failed to cancel auction')
          }
        } catch (error: any) {
          set({ error: error.message })
          throw error
        }
      },
      
      // Real-time operations
      enableLiveUpdates: () => set((state) => ({
        liveUpdates: { ...state.liveUpdates, enabled: true }
      })),
      disableLiveUpdates: () => set((state) => ({
        liveUpdates: { ...state.liveUpdates, enabled: false }
      })),
      updateConnectionStatus: (status) => set((state) => ({
        liveUpdates: { ...state.liveUpdates, connectionStatus: status }
      })),
      
      // Data fetching
      fetchAuctions: async (options = {}) => {
        set({ loading: true, error: null })
        
        try {
          const { filters, pagination } = get()
          const params = new URLSearchParams({
            page: (options.page || pagination.page).toString(),
            limit: '12',
            ...filters,
            ...options
          })
          
          const response = await fetch(`/api/auctions?${params}`)
          const data = await response.json()
          
          if (data.success) {
            if (options.append) {
              set((state) => ({
                auctions: [...state.auctions, ...data.data.auctions]
              }))
            } else {
              set({ auctions: data.data.auctions })
            }
            
            set({
              pagination: {
                ...data.data.pagination,
                hasMore: data.data.pagination.page < data.data.pagination.totalPages
              },
              liveUpdates: {
                ...get().liveUpdates,
                lastUpdate: new Date()
              }
            })
          } else {
            throw new Error(data.error?.message || 'Failed to fetch auctions')
          }
        } catch (error: any) {
          set({ error: error.message })
        } finally {
          set({ loading: false })
        }
      },
      
      fetchAuction: async (auctionId) => {
        set({ loading: true, error: null })
        
        try {
          const response = await fetch(`/api/auctions/${auctionId}`)
          const data = await response.json()
          
          if (data.success) {
            set({ 
              currentAuction: data.data.auction,
              liveUpdates: {
                ...get().liveUpdates,
                lastUpdate: new Date()
              }
            })
          } else {
            throw new Error(data.error?.message || 'Failed to fetch auction')
          }
        } catch (error: any) {
          set({ error: error.message })
        } finally {
          set({ loading: false })
        }
      },
      
      fetchUserActivity: async () => {
        try {
          // This would fetch user's auction activity
          // Implementation depends on the API endpoint
          console.log('Fetching user activity...')
        } catch (error: any) {
          console.error('Failed to fetch user activity:', error)
        }
      },
      
      // Utility functions
      getAuctionById: (auctionId) => {
        return get().auctions.find(auction => 
          auction._id.toString() === auctionId
        )
      },
      
      getActiveAuctions: () => {
        return get().auctions.filter(auction => 
          auction.status === 'active' && new Date() < new Date(auction.endTime)
        )
      },
      
      getEndingSoonAuctions: () => {
        const now = new Date()
        const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000)
        
        return get().auctions.filter(auction =>
          auction.status === 'active' &&
          new Date(auction.endTime) > now &&
          new Date(auction.endTime) <= in24Hours
        )
      },
      
      getUserBidHistory: (auctionId) => {
        const auction = get().getAuctionById(auctionId)
        return auction?.bids || []
      }
    })),
    {
      name: 'auction-store'
    }
  )
)

// Selectors for better performance
export const useAuctionSelectors = () => {
  const store = useAuctionStore()
  
  return {
    // Basic selectors
    auctions: store.auctions,
    currentAuction: store.currentAuction,
    loading: store.loading,
    error: store.error,
    
    // Computed selectors
    activeAuctions: store.getActiveAuctions(),
    endingSoonAuctions: store.getEndingSoonAuctions(),
    
    // Status selectors
    isConnected: store.liveUpdates.connectionStatus === 'connected',
    hasError: !!store.error,
    isLoading: store.loading,
    isBidding: store.bidding
  }
}