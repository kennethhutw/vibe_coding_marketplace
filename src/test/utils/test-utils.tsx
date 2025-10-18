import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { SessionProvider } from 'next-auth/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { vi } from 'vitest'

// Mock session data
export const mockSession = {
  user: {
    id: 'test-user-id',
    email: 'test@example.com',
    name: 'Test User',
    role: 'user'
  },
  expires: '2024-12-31'
}

export const mockCreatorSession = {
  user: {
    id: 'test-creator-id',
    email: 'creator@example.com',
    name: 'Test Creator',
    role: 'creator'
  },
  expires: '2024-12-31'
}

export const mockAdminSession = {
  user: {
    id: 'test-admin-id',
    email: 'admin@example.com',
    name: 'Test Admin',
    role: 'admin'
  },
  expires: '2024-12-31'
}

// Test wrapper component
interface AllTheProvidersProps {
  children: React.ReactNode
  session?: any
}

const AllTheProviders: React.FC<AllTheProvidersProps> = ({ 
  children, 
  session = null 
}) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider session={session}>
        {children}
      </SessionProvider>
    </QueryClientProvider>
  )
}

// Custom render function
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  session?: any
}

const customRender = (
  ui: ReactElement,
  options: CustomRenderOptions = {}
) => {
  const { session, ...renderOptions } = options

  return render(ui, {
    wrapper: ({ children }) => (
      <AllTheProviders session={session}>
        {children}
      </AllTheProviders>
    ),
    ...renderOptions,
  })
}

// Mock fetch function
export const mockFetch = (data: any, ok = true, status = 200) => {
  return vi.fn().mockResolvedValue({
    ok,
    status,
    json: vi.fn().mockResolvedValue(data),
    text: vi.fn().mockResolvedValue(JSON.stringify(data)),
  })
}

// Mock API responses
export const mockApiResponse = {
  success: (data: any) => ({
    success: true,
    data,
  }),
  error: (message: string, code = 400) => ({
    success: false,
    error: message,
    code,
  }),
}

// Wait for async operations
export const waitFor = (ms: number) => 
  new Promise(resolve => setTimeout(resolve, ms))

// Mock intersection observer
export const mockIntersectionObserver = () => {
  const mockIntersectionObserver = vi.fn()
  mockIntersectionObserver.mockReturnValue({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  })
  
  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    configurable: true,
    value: mockIntersectionObserver,
  })
  
  Object.defineProperty(global, 'IntersectionObserver', {
    writable: true,
    configurable: true,
    value: mockIntersectionObserver,
  })
}

// Mock resize observer
export const mockResizeObserver = () => {
  const mockResizeObserver = vi.fn()
  mockResizeObserver.mockReturnValue({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  })
  
  Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    configurable: true,
    value: mockResizeObserver,
  })
}

// Mock window.matchMedia
export const mockMatchMedia = (matches = false) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(), // deprecated
      removeListener: vi.fn(), // deprecated
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

// Mock localStorage
export const mockLocalStorage = () => {
  const localStorageMock = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  }
  
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
  })
  
  return localStorageMock
}

// Mock router
export const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  prefetch: vi.fn(),
  back: vi.fn(),
  pathname: '/',
  query: {},
  asPath: '/',
  route: '/',
  events: {
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
  },
}

// Test data generators
export const generateMockApp = (overrides = {}) => ({
  _id: 'test-app-id',
  title: 'Test App',
  description: 'This is a test app description',
  creator: {
    _id: 'creator-id',
    username: 'testcreator',
    displayName: 'Test Creator',
  },
  category: 'productivity',
  tags: ['productivity', 'test'],
  media: {
    logo: '/test-logo.png',
    screenshots: ['/screenshot1.png'],
  },
  pricing: {
    type: 'free' as const,
    currency: 'USD',
  },
  stats: {
    rating: 4.5,
    reviewCount: 10,
    downloads: 100,
    views: 500,
    favorites: 25,
  },
  status: 'published' as const,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
})

export const generateMockAuction = (overrides = {}) => ({
  _id: 'test-auction-id',
  title: 'Test Auction',
  description: 'This is a test auction description',
  app: generateMockApp(),
  creator: {
    _id: 'creator-id',
    username: 'testcreator',
    displayName: 'Test Creator',
  },
  startingPrice: 100,
  reservePrice: 500,
  currentBid: 250,
  bidCount: 3,
  startTime: new Date('2024-01-01T10:00:00Z'),
  endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
  status: 'active' as const,
  bids: [
    {
      bidder: { _id: 'bidder1', displayName: 'Bidder One' },
      amount: 150,
      timestamp: new Date('2024-01-01T11:00:00Z'),
    },
    {
      bidder: { _id: 'bidder2', displayName: 'Bidder Two' },
      amount: 200,
      timestamp: new Date('2024-01-01T12:00:00Z'),
    },
    {
      bidder: { _id: 'bidder3', displayName: 'Bidder Three' },
      amount: 250,
      timestamp: new Date('2024-01-01T13:00:00Z'),
    },
  ],
  ...overrides,
})

export const generateMockUser = (overrides = {}) => ({
  _id: 'test-user-id',
  email: 'test@example.com',
  username: 'testuser',
  displayName: 'Test User',
  role: 'user' as const,
  profile: {
    bio: 'Test user bio',
    website: 'https://testuser.com',
    socialLinks: {
      github: 'testuser',
      twitter: 'testuser',
    },
    skills: ['React', 'TypeScript'],
    location: 'Test City',
  },
  stats: {
    appsCreated: 5,
    totalDownloads: 1000,
    totalEarnings: 500,
    rating: 4.5,
    reviewCount: 20,
  },
  preferences: {
    notifications: {
      email: true,
      push: true,
      marketing: false,
    },
    privacy: {
      showEmail: false,
      showStats: true,
    },
  },
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
})

export const generateMockReview = (overrides = {}) => ({
  _id: 'test-review-id',
  app: 'test-app-id',
  user: {
    _id: 'reviewer-id',
    displayName: 'Test Reviewer',
  },
  rating: 5,
  title: 'Great app!',
  content: 'This app is really useful and well-designed.',
  pros: ['Easy to use', 'Great design'],
  cons: ['Could be faster'],
  helpful: 5,
  reported: false,
  status: 'published' as const,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides,
})

// Export everything including the custom render
export * from '@testing-library/react'
export { customRender as render }