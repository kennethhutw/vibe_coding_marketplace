import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AuctionCard } from '@/components/features/auctions/AuctionCard'

// Mock the router
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

// Mock the session
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: {
      user: {
        id: 'user123',
        email: 'test@example.com'
      }
    },
    status: 'authenticated'
  })
}))

const mockAuction = {
  _id: '507f1f77bcf86cd799439011',
  title: 'Premium Task Manager App',
  description: 'A comprehensive task management application with advanced features',
  app: {
    _id: 'app123',
    title: 'TaskMaster Pro',
    media: {
      logo: '/task-manager-logo.png',
      screenshots: ['/screenshot1.png']
    }
  },
  creator: {
    _id: 'creator123',
    username: 'appcreator',
    displayName: 'App Creator'
  },
  startingPrice: 100,
  reservePrice: 500,
  currentBid: 250,
  bidCount: 5,
  startTime: new Date('2024-01-01T10:00:00Z'),
  endTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
  status: 'active' as const,
  bids: [
    {
      bidder: { _id: 'bidder1', displayName: 'Bidder One' },
      amount: 250,
      timestamp: new Date('2024-01-01T12:00:00Z')
    }
  ]
}

describe('AuctionCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders auction information correctly', () => {
    render(<AuctionCard auction={mockAuction} />)
    
    expect(screen.getByText('Premium Task Manager App')).toBeInTheDocument()
    expect(screen.getByText('A comprehensive task management application with advanced features')).toBeInTheDocument()
    expect(screen.getByText('App Creator')).toBeInTheDocument()
    expect(screen.getByText('$250')).toBeInTheDocument()
    expect(screen.getByText('5 bids')).toBeInTheDocument()
  })

  it('displays auction status correctly', () => {
    render(<AuctionCard auction={mockAuction} />)
    
    expect(screen.getByText('Active')).toBeInTheDocument()
    expect(screen.getByTestId('auction-status')).toHaveClass('status-active')
  })

  it('shows time remaining when auction is active', () => {
    render(<AuctionCard auction={mockAuction} showTimeRemaining={true} />)
    
    expect(screen.getByTestId('time-remaining')).toBeInTheDocument()
    expect(screen.getByText(/hours remaining/i)).toBeInTheDocument()
  })

  it('displays bid button when showBidButton is true and user is authenticated', () => {
    render(<AuctionCard auction={mockAuction} showBidButton={true} />)
    
    expect(screen.getByRole('button', { name: /place bid/i })).toBeInTheDocument()
  })

  it('does not show bid button for auction creator', () => {
    const creatorAuction = {
      ...mockAuction,
      creator: {
        _id: 'user123', // Same as logged in user
        username: 'testuser',
        displayName: 'Test User'
      }
    }

    render(<AuctionCard auction={creatorAuction} showBidButton={true} />)
    
    expect(screen.queryByRole('button', { name: /place bid/i })).not.toBeInTheDocument()
    expect(screen.getByText('Your auction')).toBeInTheDocument()
  })

  it('shows ended status for completed auctions', () => {
    const endedAuction = {
      ...mockAuction,
      status: 'ended' as const,
      endTime: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
      winner: {
        _id: 'winner123',
        displayName: 'Winning Bidder'
      }
    }

    render(<AuctionCard auction={endedAuction} />)
    
    expect(screen.getByText('Ended')).toBeInTheDocument()
    expect(screen.getByText('Won by Winning Bidder')).toBeInTheDocument()
  })

  it('shows reserve price information when available', () => {
    render(<AuctionCard auction={mockAuction} showReservePrice={true} />)
    
    expect(screen.getByText('Reserve: $500')).toBeInTheDocument()
  })

  it('indicates when reserve price is met', () => {
    const reserveMetAuction = {
      ...mockAuction,
      currentBid: 600 // Above reserve price
    }

    render(<AuctionCard auction={reserveMetAuction} showReservePrice={true} />)
    
    expect(screen.getByText('Reserve met')).toBeInTheDocument()
    expect(screen.getByTestId('reserve-status')).toHaveClass('reserve-met')
  })

  it('handles bid button click', async () => {
    const mockOnBid = vi.fn()
    render(
      <AuctionCard 
        auction={mockAuction} 
        showBidButton={true}
        onBid={mockOnBid}
      />
    )
    
    const bidButton = screen.getByRole('button', { name: /place bid/i })
    fireEvent.click(bidButton)
    
    expect(mockOnBid).toHaveBeenCalledWith(mockAuction._id)
  })

  it('navigates to auction detail page when clicked', () => {
    render(<AuctionCard auction={mockAuction} />)
    
    const card = screen.getByTestId('auction-card')
    fireEvent.click(card)
    
    expect(mockPush).toHaveBeenCalledWith('/auctions/507f1f77bcf86cd799439011')
  })

  it('shows minimum bid amount', () => {
    render(<AuctionCard auction={mockAuction} />)
    
    expect(screen.getByText('Min bid: $251')).toBeInTheDocument()
  })

  it('displays auction without bids correctly', () => {
    const noBidsAuction = {
      ...mockAuction,
      currentBid: 0,
      bidCount: 0,
      bids: []
    }

    render(<AuctionCard auction={noBidsAuction} />)
    
    expect(screen.getByText('Starting: $100')).toBeInTheDocument()
    expect(screen.getByText('No bids yet')).toBeInTheDocument()
  })

  it('shows pending status for auctions not yet started', () => {
    const pendingAuction = {
      ...mockAuction,
      status: 'pending' as const,
      startTime: new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now
    }

    render(<AuctionCard auction={pendingAuction} />)
    
    expect(screen.getByText('Pending')).toBeInTheDocument()
    expect(screen.getByText(/starts in/i)).toBeInTheDocument()
  })

  it('handles loading state', () => {
    render(<AuctionCard auction={null} loading={true} />)
    
    expect(screen.getByTestId('auction-card-skeleton')).toBeInTheDocument()
  })

  it('displays bid history when expanded', async () => {
    render(<AuctionCard auction={mockAuction} showBidHistory={true} />)
    
    const expandButton = screen.getByRole('button', { name: /show bid history/i })
    fireEvent.click(expandButton)
    
    await waitFor(() => {
      expect(screen.getByText('Bidder One')).toBeInTheDocument()
      expect(screen.getByText('$250')).toBeInTheDocument()
    })
  })

  it('shows watch button for non-participants', () => {
    render(<AuctionCard auction={mockAuction} showWatchButton={true} />)
    
    expect(screen.getByRole('button', { name: /watch auction/i })).toBeInTheDocument()
  })

  it('handles watch button click', () => {
    const mockOnWatch = vi.fn()
    render(
      <AuctionCard 
        auction={mockAuction} 
        showWatchButton={true}
        onWatch={mockOnWatch}
      />
    )
    
    const watchButton = screen.getByRole('button', { name: /watch auction/i })
    fireEvent.click(watchButton)
    
    expect(mockOnWatch).toHaveBeenCalledWith(mockAuction._id)
  })

  it('displays correct currency formatting', () => {
    const eurAuction = {
      ...mockAuction,
      currency: 'EUR',
      currentBid: 250
    }

    render(<AuctionCard auction={eurAuction} />)
    
    expect(screen.getByText('€250')).toBeInTheDocument()
  })

  it('shows auction urgency indicators', () => {
    const urgentAuction = {
      ...mockAuction,
      endTime: new Date(Date.now() + 60 * 60 * 1000) // 1 hour remaining
    }

    render(<AuctionCard auction={urgentAuction} showTimeRemaining={true} />)
    
    expect(screen.getByTestId('time-remaining')).toHaveClass('urgent')
  })

  it('handles error states gracefully', () => {
    const errorAuction = {
      ...mockAuction,
      app: null, // Missing app data
      creator: null // Missing creator data
    }

    render(<AuctionCard auction={errorAuction} />)
    
    expect(screen.getByText('Unknown App')).toBeInTheDocument()
    expect(screen.getByText('Unknown Creator')).toBeInTheDocument()
  })
})