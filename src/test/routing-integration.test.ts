/**
 * Integration test for the routing system
 * This test verifies that all routing utilities work correctly
 */

import { routes, navigation, breadcrumbs, urlParams } from '@/lib/routes'

describe('Routing Integration', () => {
  describe('Route Generation', () => {
    test('should generate correct app routes', () => {
      expect(routes.apps.list).toBe('/apps')
      expect(routes.apps.detail('123')).toBe('/apps/123')
      expect(routes.apps.search('test')).toBe('/apps?search=test')
      expect(routes.apps.category('Web Development')).toBe('/apps?category=Web%20Development')
    })

    test('should generate correct auction routes', () => {
      expect(routes.auctions.list).toBe('/auctions')
      expect(routes.auctions.detail('456')).toBe('/auctions/456')
    })

    test('should generate correct creator routes', () => {
      expect(routes.creators.list).toBe('/creators')
      expect(routes.creators.profile('john')).toBe('/creators/john')
    })

    test('should generate correct wishlist routes', () => {
      expect(routes.wishlist.list).toBe('/wishlist')
      expect(routes.wishlist.detail('789')).toBe('/wishlist/789')
    })

    test('should generate correct search routes', () => {
      expect(routes.search.general('test')).toBe('/search?q=test')
      expect(routes.search.general('test', 'apps')).toBe('/search?q=test&type=apps')
      expect(routes.search.apps('react')).toBe('/search?q=react&type=apps')
    })
  })

  describe('Navigation Utilities', () => {
    test('should generate navigation paths', () => {
      expect(navigation.toApp('123')).toBe('/apps/123')
      expect(navigation.toAuction('456')).toBe('/auctions/456')
      expect(navigation.toCreator('john')).toBe('/creators/john')
      expect(navigation.toSearch('test')).toBe('/search?q=test')
      expect(navigation.toWishlistItem('789')).toBe('/wishlist/789')
    })

    test('should generate filtered app paths', () => {
      const filters = {
        category: 'Web Development',
        search: 'react',
        sortBy: 'newest',
        rating: 4.5,
        tags: ['javascript', 'react'],
        pricingTypes: ['free', 'paid']
      }
      
      const result = navigation.toAppsWithFilters(filters)
      expect(result).toContain('/apps?')
      expect(result).toContain('category=Web%20Development')
      expect(result).toContain('search=react')
      expect(result).toContain('sortBy=newest')
      expect(result).toContain('rating=4.5')
      expect(result).toContain('tags=javascript%2Creact')
      expect(result).toContain('pricingTypes=free%2Cpaid')
    })
  })

  describe('Breadcrumb Generation', () => {
    test('should generate app breadcrumbs', () => {
      const app = { title: 'My App', category: 'Web Development' }
      const crumbs = breadcrumbs.forApp(app)
      
      expect(crumbs).toHaveLength(4)
      expect(crumbs[0]).toEqual({ label: '首頁', href: '/' })
      expect(crumbs[1]).toEqual({ label: '應用程式', href: '/apps' })
      expect(crumbs[2]).toEqual({ label: 'Web Development', href: '/apps?category=Web%20Development' })
      expect(crumbs[3]).toEqual({ label: 'My App', href: '#', current: true })
    })

    test('should generate auction breadcrumbs', () => {
      const auction = { title: 'My Auction' }
      const crumbs = breadcrumbs.forAuction(auction)
      
      expect(crumbs).toHaveLength(3)
      expect(crumbs[0]).toEqual({ label: '首頁', href: '/' })
      expect(crumbs[1]).toEqual({ label: '拍賣', href: '/auctions' })
      expect(crumbs[2]).toEqual({ label: 'My Auction', href: '#', current: true })
    })

    test('should generate creator breadcrumbs', () => {
      const creator = { displayName: 'John Doe' }
      const crumbs = breadcrumbs.forCreator(creator)
      
      expect(crumbs).toHaveLength(3)
      expect(crumbs[0]).toEqual({ label: '首頁', href: '/' })
      expect(crumbs[1]).toEqual({ label: '創作者', href: '/creators' })
      expect(crumbs[2]).toEqual({ label: 'John Doe', href: '#', current: true })
    })

    test('should generate search breadcrumbs', () => {
      const crumbs = breadcrumbs.forSearch('test query', 'apps')
      
      expect(crumbs).toHaveLength(2)
      expect(crumbs[0]).toEqual({ label: '首頁', href: '/' })
      expect(crumbs[1]).toEqual({ label: '搜尋結果: "test query"', href: '#', current: true })
    })

    test('should generate wishlist breadcrumbs', () => {
      const item = { title: 'My Request' }
      const crumbs = breadcrumbs.forWishlist(item)
      
      expect(crumbs).toHaveLength(3)
      expect(crumbs[0]).toEqual({ label: '首頁', href: '/' })
      expect(crumbs[1]).toEqual({ label: '許願池', href: '/wishlist' })
      expect(crumbs[2]).toEqual({ label: 'My Request', href: '#', current: true })
    })
  })

  describe('URL Parameter Parsing', () => {
    test('should parse app filters from URL params', () => {
      const params = new URLSearchParams('category=Web%20Development&search=react&sortBy=newest&rating=4.5&tags=javascript%2Creact&pricingTypes=free%2Cpaid')
      const filters = urlParams.parseAppFilters(params)
      
      expect(filters).toEqual({
        category: 'Web Development',
        search: 'react',
        sortBy: 'newest',
        rating: 4.5,
        tags: ['javascript', 'react'],
        pricingTypes: ['free', 'paid']
      })
    })

    test('should parse auction filters from URL params', () => {
      const params = new URLSearchParams('status=active&category=Games&sortBy=endTime')
      const filters = urlParams.parseAuctionFilters(params)
      
      expect(filters).toEqual({
        status: 'active',
        category: 'Games',
        sortBy: 'endTime'
      })
    })

    test('should parse search filters from URL params', () => {
      const params = new URLSearchParams('q=test&type=apps&category=Web%20Development&sortBy=relevance&priceRange=0-100&rating=4%2B')
      const filters = urlParams.parseSearchFilters(params)
      
      expect(filters).toEqual({
        query: 'test',
        type: 'apps',
        category: 'Web Development',
        sortBy: 'relevance',
        priceRange: '0-100',
        rating: '4+'
      })
    })
  })
})

// Mock test to verify the routing system is properly integrated
describe('Routing System Integration', () => {
  test('should have all required route definitions', () => {
    // Verify main route categories exist
    expect(routes.home).toBeDefined()
    expect(routes.apps).toBeDefined()
    expect(routes.auctions).toBeDefined()
    expect(routes.creators).toBeDefined()
    expect(routes.invest).toBeDefined()
    expect(routes.wishlist).toBeDefined()
    expect(routes.search).toBeDefined()
    expect(routes.auth).toBeDefined()
    expect(routes.dashboard).toBeDefined()
    expect(routes.creator).toBeDefined()
    expect(routes.admin).toBeDefined()
    expect(routes.api).toBeDefined()
  })

  test('should have all navigation utilities', () => {
    expect(navigation.toApp).toBeDefined()
    expect(navigation.toAuction).toBeDefined()
    expect(navigation.toCreator).toBeDefined()
    expect(navigation.toSearch).toBeDefined()
    expect(navigation.toAppsWithFilters).toBeDefined()
    expect(navigation.toAuctionsWithFilters).toBeDefined()
    expect(navigation.toInvestInApp).toBeDefined()
    expect(navigation.toWishlistItem).toBeDefined()
  })

  test('should have all breadcrumb generators', () => {
    expect(breadcrumbs.forApp).toBeDefined()
    expect(breadcrumbs.forAuction).toBeDefined()
    expect(breadcrumbs.forCreator).toBeDefined()
    expect(breadcrumbs.forSearch).toBeDefined()
    expect(breadcrumbs.forWishlist).toBeDefined()
    expect(breadcrumbs.forDashboard).toBeDefined()
  })

  test('should have all URL parameter parsers', () => {
    expect(urlParams.parseAppFilters).toBeDefined()
    expect(urlParams.parseAuctionFilters).toBeDefined()
    expect(urlParams.parseSearchFilters).toBeDefined()
  })
})