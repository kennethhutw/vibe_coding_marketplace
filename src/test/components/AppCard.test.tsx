import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AppCard } from '@/components/features/apps/AppCard'

// Mock the router
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

const mockApp = {
  _id: '507f1f77bcf86cd799439011',
  title: 'Test App',
  description: 'This is a test app description',
  creator: {
    _id: 'creator1',
    username: 'testcreator',
    displayName: 'Test Creator'
  },
  category: 'productivity',
  tags: ['productivity', 'tools'],
  media: {
    logo: '/test-logo.png',
    screenshots: ['/screenshot1.png', '/screenshot2.png']
  },
  pricing: {
    type: 'free' as const,
    currency: 'USD'
  },
  stats: {
    rating: 4.5,
    reviewCount: 25,
    downloads: 1000,
    views: 5000,
    favorites: 50
  },
  status: 'published' as const,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-15')
}

describe('AppCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders app information correctly in grid view', () => {
    render(<AppCard app={mockApp} variant="grid" />)
    
    expect(screen.getByText('Test App')).toBeInTheDocument()
    expect(screen.getByText('This is a test app description')).toBeInTheDocument()
    expect(screen.getByText('Test Creator')).toBeInTheDocument()
    expect(screen.getByText('4.5')).toBeInTheDocument()
    expect(screen.getByText('(25 reviews)')).toBeInTheDocument()
  })

  it('renders app information correctly in list view', () => {
    render(<AppCard app={mockApp} variant="list" />)
    
    expect(screen.getByText('Test App')).toBeInTheDocument()
    expect(screen.getByText('This is a test app description')).toBeInTheDocument()
    expect(screen.getByText('Test Creator')).toBeInTheDocument()
  })

  it('displays pricing information for free apps', () => {
    render(<AppCard app={mockApp} variant="grid" />)
    
    expect(screen.getByText('Free')).toBeInTheDocument()
  })

  it('displays pricing information for paid apps', () => {
    const paidApp = {
      ...mockApp,
      pricing: {
        type: 'paid' as const,
        price: 29.99,
        currency: 'USD'
      }
    }

    render(<AppCard app={paidApp} variant="grid" />)
    
    expect(screen.getByText('$29.99')).toBeInTheDocument()
  })

  it('displays tags correctly', () => {
    render(<AppCard app={mockApp} variant="grid" />)
    
    expect(screen.getByText('productivity')).toBeInTheDocument()
    expect(screen.getByText('tools')).toBeInTheDocument()
  })

  it('shows stats when showStats is true', () => {
    render(<AppCard app={mockApp} variant="grid" showStats={true} />)
    
    expect(screen.getByText('1,000 downloads')).toBeInTheDocument()
    expect(screen.getByText('50 favorites')).toBeInTheDocument()
  })

  it('hides stats when showStats is false', () => {
    render(<AppCard app={mockApp} variant="grid" showStats={false} />)
    
    expect(screen.queryByText('1,000 downloads')).not.toBeInTheDocument()
    expect(screen.queryByText('50 favorites')).not.toBeInTheDocument()
  })

  it('shows action buttons when showActions is true', () => {
    render(<AppCard app={mockApp} variant="grid" showActions={true} />)
    
    expect(screen.getByRole('button', { name: /view details/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add to favorites/i })).toBeInTheDocument()
  })

  it('navigates to app detail page when clicked', () => {
    render(<AppCard app={mockApp} variant="grid" />)
    
    const card = screen.getByTestId('app-card')
    fireEvent.click(card)
    
    expect(mockPush).toHaveBeenCalledWith('/apps/507f1f77bcf86cd799439011')
  })

  it('navigates to creator page when creator name is clicked', () => {
    render(<AppCard app={mockApp} variant="grid" />)
    
    const creatorLink = screen.getByText('Test Creator')
    fireEvent.click(creatorLink)
    
    expect(mockPush).toHaveBeenCalledWith('/creators/creator1')
  })

  it('handles missing optional data gracefully', () => {
    const minimalApp = {
      ...mockApp,
      description: '',
      media: {
        logo: '',
        screenshots: []
      },
      stats: {
        rating: 0,
        reviewCount: 0,
        downloads: 0,
        views: 0,
        favorites: 0
      }
    }

    render(<AppCard app={minimalApp} variant="grid" />)
    
    expect(screen.getByText('Test App')).toBeInTheDocument()
    expect(screen.getByText('No description available')).toBeInTheDocument()
    expect(screen.getByText('No ratings yet')).toBeInTheDocument()
  })

  it('displays correct rating stars', () => {
    render(<AppCard app={mockApp} variant="grid" />)
    
    const ratingStars = screen.getAllByTestId('rating-star')
    expect(ratingStars).toHaveLength(5)
    
    // Check that 4 stars are filled (for 4.5 rating)
    const filledStars = ratingStars.filter(star => 
      star.classList.contains('text-yellow-400')
    )
    expect(filledStars).toHaveLength(4)
  })

  it('handles long titles and descriptions correctly', () => {
    const longContentApp = {
      ...mockApp,
      title: 'This is a very long app title that should be truncated properly',
      description: 'This is a very long description that should be truncated to fit within the card layout without breaking the design'
    }

    render(<AppCard app={longContentApp} variant="grid" />)
    
    // The component should handle long content gracefully
    expect(screen.getByText(/This is a very long app title/)).toBeInTheDocument()
    expect(screen.getByText(/This is a very long description/)).toBeInTheDocument()
  })

  it('shows loading state when app data is loading', () => {
    render(<AppCard app={null} variant="grid" loading={true} />)
    
    expect(screen.getByTestId('app-card-skeleton')).toBeInTheDocument()
  })

  it('applies correct CSS classes for different variants', () => {
    const { rerender } = render(<AppCard app={mockApp} variant="grid" />)
    
    let card = screen.getByTestId('app-card')
    expect(card).toHaveClass('grid-card')
    
    rerender(<AppCard app={mockApp} variant="list" />)
    
    card = screen.getByTestId('app-card')
    expect(card).toHaveClass('list-card')
  })

  it('handles favorite button click', () => {
    const mockOnFavorite = vi.fn()
    render(
      <AppCard 
        app={mockApp} 
        variant="grid" 
        showActions={true}
        onFavorite={mockOnFavorite}
      />
    )
    
    const favoriteButton = screen.getByRole('button', { name: /add to favorites/i })
    fireEvent.click(favoriteButton)
    
    expect(mockOnFavorite).toHaveBeenCalledWith(mockApp._id)
  })

  it('shows different states for favorited apps', () => {
    render(
      <AppCard 
        app={{...mockApp, isFavorited: true}} 
        variant="grid" 
        showActions={true}
      />
    )
    
    expect(screen.getByRole('button', { name: /remove from favorites/i })).toBeInTheDocument()
  })
})