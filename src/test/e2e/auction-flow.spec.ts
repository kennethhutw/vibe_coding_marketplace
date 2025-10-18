import { test, expect } from '@playwright/test'

test.describe('Auction Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to auctions page
    await page.goto('/auctions')
  })

  test('should display active auctions', async ({ page }) => {
    // Check if auctions page loads correctly
    await expect(page).toHaveTitle(/Auctions/)
    await expect(page.getByRole('heading', { name: 'Active Auctions' })).toBeVisible()

    // Check for auction filters
    await expect(page.getByText('Status')).toBeVisible()
    await expect(page.getByText('Category')).toBeVisible()
    await expect(page.getByText('Sort by')).toBeVisible()

    // Check if auction cards are displayed
    const auctionCards = page.locator('[data-testid="auction-card"]')
    await expect(auctionCards.first()).toBeVisible()
  })

  test('should filter auctions by status', async ({ page }) => {
    // Filter by active auctions
    await page.getByText('Status').click()
    await page.getByRole('option', { name: 'Active' }).click()

    // Wait for filtered results
    await page.waitForLoadState('networkidle')

    // Check if active auctions are displayed
    const activeAuctions = page.locator('[data-testid="auction-card"]')
    await expect(activeAuctions.first()).toBeVisible()
    
    // Verify status indicators show "Active"
    await expect(page.getByText('Active').first()).toBeVisible()
  })

  test('should view auction details', async ({ page }) => {
    // Click on the first auction card
    const firstAuction = page.locator('[data-testid="auction-card"]').first()
    await firstAuction.click()

    // Wait for navigation to auction detail page
    await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

    // Check auction detail page elements
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText('Current Bid')).toBeVisible()
    await expect(page.getByText('Time Remaining')).toBeVisible()
    await expect(page.getByText('Bid History')).toBeVisible()
    await expect(page.getByText('App Details')).toBeVisible()

    // Check for bidding interface
    await expect(page.getByText('Place Bid')).toBeVisible()
    await expect(page.getByPlaceholder('Enter bid amount')).toBeVisible()
  })

  test('should display countdown timer', async ({ page }) => {
    // Navigate to auction detail page
    await page.locator('[data-testid="auction-card"]').first().click()
    await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

    // Check if countdown timer is visible
    const timer = page.locator('[data-testid="countdown-timer"]')
    await expect(timer).toBeVisible()

    // Check if timer shows days, hours, minutes, seconds
    await expect(timer.getByText(/\d+d/)).toBeVisible()
    await expect(timer.getByText(/\d+h/)).toBeVisible()
    await expect(timer.getByText(/\d+m/)).toBeVisible()
    await expect(timer.getByText(/\d+s/)).toBeVisible()
  })

  test('should show bid history', async ({ page }) => {
    // Navigate to auction detail page
    await page.locator('[data-testid="auction-card"]').first().click()
    await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

    // Check bid history section
    const bidHistory = page.locator('[data-testid="bid-history"]')
    await expect(bidHistory).toBeVisible()

    // Check if bid entries are displayed
    const bidEntries = bidHistory.locator('[data-testid="bid-entry"]')
    if (await bidEntries.count() > 0) {
      await expect(bidEntries.first()).toBeVisible()
      
      // Check bid entry details
      await expect(bidEntries.first().getByText(/\$\d+/)).toBeVisible() // Bid amount
      await expect(bidEntries.first().getByText(/ago/)).toBeVisible() // Time ago
    }
  })

  test('should require authentication for bidding', async ({ page }) => {
    // Navigate to auction detail page without being logged in
    await page.locator('[data-testid="auction-card"]').first().click()
    await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

    // Try to place a bid
    const bidButton = page.getByRole('button', { name: 'Place Bid' })
    
    if (await bidButton.isVisible()) {
      await bidButton.click()
      
      // Should redirect to login or show login modal
      await expect(page.getByText('Sign in to place bids')).toBeVisible()
    } else {
      // Should show login prompt
      await expect(page.getByText('Sign in to bid')).toBeVisible()
    }
  })

  test('should validate bid amounts', async ({ page, context }) => {
    // Mock authentication
    await context.addCookies([{
      name: 'next-auth.session-token',
      value: 'mock-session-token',
      domain: 'localhost',
      path: '/'
    }])

    // Navigate to auction detail page
    await page.locator('[data-testid="auction-card"]').first().click()
    await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

    // Get current bid amount
    const currentBidText = await page.getByText(/Current Bid: \$\d+/).textContent()
    const currentBid = parseInt(currentBidText?.match(/\$(\d+)/)?.[1] || '0')

    // Try to place a bid lower than current bid
    const bidInput = page.getByPlaceholder('Enter bid amount')
    await bidInput.fill((currentBid - 10).toString())
    
    const placeBidButton = page.getByRole('button', { name: 'Place Bid' })
    await placeBidButton.click()

    // Should show validation error
    await expect(page.getByText('Bid must be higher than current bid')).toBeVisible()

    // Try to place a valid bid
    await bidInput.fill((currentBid + 50).toString())
    await placeBidButton.click()

    // Should show success message or update bid
    await expect(page.getByText('Bid placed successfully')).toBeVisible()
  })

  test('should show auction status changes', async ({ page }) => {
    // Check for different auction statuses
    const auctionCards = page.locator('[data-testid="auction-card"]')
    
    // Look for different status indicators
    const statusElements = page.locator('[data-testid="auction-status"]')
    
    if (await statusElements.count() > 0) {
      // Check for various statuses
      const statuses = ['Active', 'Ending Soon', 'Ended', 'Pending']
      
      for (const status of statuses) {
        const statusElement = page.getByText(status).first()
        if (await statusElement.isVisible()) {
          await expect(statusElement).toBeVisible()
        }
      }
    }
  })

  test('should display reserve price information', async ({ page }) => {
    // Navigate to auction detail page
    await page.locator('[data-testid="auction-card"]').first().click()
    await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

    // Check for reserve price information
    const reserveInfo = page.locator('[data-testid="reserve-info"]')
    
    if (await reserveInfo.isVisible()) {
      await expect(reserveInfo).toBeVisible()
      
      // Check if reserve is met or not met
      const reserveStatus = reserveInfo.locator('[data-testid="reserve-status"]')
      await expect(reserveStatus).toBeVisible()
    }
  })

  test('should handle auction ending', async ({ page }) => {
    // Look for auctions that are ending soon
    const endingSoonAuctions = page.locator('[data-testid="auction-card"]')
      .filter({ hasText: 'Ending Soon' })

    if (await endingSoonAuctions.count() > 0) {
      await endingSoonAuctions.first().click()
      await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

      // Check for urgency indicators
      await expect(page.getByText('Ending Soon')).toBeVisible()
      
      // Check if timer shows urgency (red color, etc.)
      const timer = page.locator('[data-testid="countdown-timer"]')
      await expect(timer).toHaveClass(/urgent|ending-soon/)
    }
  })

  test('should show auction creator information', async ({ page }) => {
    // Navigate to auction detail page
    await page.locator('[data-testid="auction-card"]').first().click()
    await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

    // Check creator information section
    const creatorInfo = page.locator('[data-testid="creator-info"]')
    await expect(creatorInfo).toBeVisible()

    // Check creator details
    await expect(creatorInfo.getByText('Creator')).toBeVisible()
    
    // Check if creator name is clickable
    const creatorLink = creatorInfo.getByRole('link')
    if (await creatorLink.isVisible()) {
      await expect(creatorLink).toBeVisible()
    }
  })

  test('should handle watch/unwatch functionality', async ({ page, context }) => {
    // Mock authentication
    await context.addCookies([{
      name: 'next-auth.session-token',
      value: 'mock-session-token',
      domain: 'localhost',
      path: '/'
    }])

    // Navigate to auction detail page
    await page.locator('[data-testid="auction-card"]').first().click()
    await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

    // Check for watch button
    const watchButton = page.getByRole('button', { name: /Watch|Unwatch/ })
    
    if (await watchButton.isVisible()) {
      const initialText = await watchButton.textContent()
      
      // Click watch/unwatch button
      await watchButton.click()
      
      // Wait for state change
      await page.waitForTimeout(1000)
      
      // Check if button text changed
      const newText = await watchButton.textContent()
      expect(newText).not.toBe(initialText)
    }
  })

  test('should be responsive on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Check mobile layout
    const auctionCards = page.locator('[data-testid="auction-card"]')
    await expect(auctionCards.first()).toBeVisible()

    // Navigate to auction detail on mobile
    await auctionCards.first().click()
    await page.waitForURL(/\/auctions\/[a-zA-Z0-9]+/)

    // Check if mobile layout is applied
    const bidSection = page.locator('[data-testid="bid-section"]')
    await expect(bidSection).toBeVisible()

    // Check if countdown timer is visible on mobile
    const timer = page.locator('[data-testid="countdown-timer"]')
    await expect(timer).toBeVisible()
  })

  test('should handle network errors gracefully', async ({ page }) => {
    // Simulate network failure
    await page.route('**/api/auctions/**', route => {
      route.abort('failed')
    })

    // Try to load auction detail page
    await page.goto('/auctions/test-auction-id')

    // Should show error message
    await expect(page.getByText('Failed to load auction')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible()
  })
})