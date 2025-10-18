import { test, expect } from '@playwright/test'

test.describe('App Discovery Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the homepage
    await page.goto('/')
  })

  test('should display homepage with app rankings', async ({ page }) => {
    // Check if the homepage loads correctly
    await expect(page).toHaveTitle(/Vibe Coding Platform/)
    
    // Check for main navigation
    await expect(page.locator('nav')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Apps' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Auctions' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Creators' })).toBeVisible()

    // Check for ranking sections
    await expect(page.getByText('Most Popular Apps')).toBeVisible()
    await expect(page.getByText('Latest Apps')).toBeVisible()
    await expect(page.getByText('Top Creators')).toBeVisible()

    // Check if app cards are displayed
    const appCards = page.locator('[data-testid="app-card"]')
    await expect(appCards.first()).toBeVisible()
  })

  test('should navigate to apps listing page', async ({ page }) => {
    // Click on Apps navigation link
    await page.getByRole('link', { name: 'Apps' }).click()
    
    // Verify we're on the apps page
    await expect(page).toHaveURL('/apps')
    await expect(page.getByRole('heading', { name: 'Discover Apps' })).toBeVisible()

    // Check for search and filter functionality
    await expect(page.getByPlaceholder('Search apps...')).toBeVisible()
    await expect(page.getByText('Category')).toBeVisible()
    await expect(page.getByText('Sort by')).toBeVisible()

    // Check if apps are displayed
    const appGrid = page.locator('[data-testid="app-grid"]')
    await expect(appGrid).toBeVisible()
  })

  test('should search for apps', async ({ page }) => {
    await page.goto('/apps')
    
    // Search for productivity apps
    const searchInput = page.getByPlaceholder('Search apps...')
    await searchInput.fill('productivity')
    await searchInput.press('Enter')

    // Wait for search results
    await page.waitForLoadState('networkidle')
    
    // Check if search results are displayed
    const searchResults = page.locator('[data-testid="app-card"]')
    await expect(searchResults.first()).toBeVisible()
    
    // Verify search term is highlighted or results are relevant
    await expect(page.getByText('productivity', { exact: false })).toBeVisible()
  })

  test('should filter apps by category', async ({ page }) => {
    await page.goto('/apps')
    
    // Open category filter
    await page.getByText('Category').click()
    await page.getByRole('option', { name: 'Productivity' }).click()

    // Wait for filtered results
    await page.waitForLoadState('networkidle')
    
    // Check if filtered results are displayed
    const filteredApps = page.locator('[data-testid="app-card"]')
    await expect(filteredApps.first()).toBeVisible()
    
    // Verify filter is applied
    await expect(page.getByText('Productivity')).toBeVisible()
  })

  test('should view app details', async ({ page }) => {
    await page.goto('/apps')
    
    // Click on the first app card
    const firstApp = page.locator('[data-testid="app-card"]').first()
    await firstApp.click()

    // Wait for navigation to app detail page
    await page.waitForURL(/\/apps\/[a-zA-Z0-9]+/)
    
    // Check app detail page elements
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText('Description')).toBeVisible()
    await expect(page.getByText('Screenshots')).toBeVisible()
    await expect(page.getByText('Reviews')).toBeVisible()
    await expect(page.getByText('Creator')).toBeVisible()

    // Check for action buttons
    await expect(page.getByRole('button', { name: 'Add to Favorites' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Share' })).toBeVisible()
  })

  test('should display app screenshots and media', async ({ page }) => {
    await page.goto('/apps')
    
    // Navigate to app detail page
    await page.locator('[data-testid="app-card"]').first().click()
    await page.waitForURL(/\/apps\/[a-zA-Z0-9]+/)

    // Check for screenshot gallery
    const screenshotGallery = page.locator('[data-testid="screenshot-gallery"]')
    await expect(screenshotGallery).toBeVisible()

    // Check if screenshots are clickable
    const firstScreenshot = screenshotGallery.locator('img').first()
    await expect(firstScreenshot).toBeVisible()
    
    // Click on screenshot to open modal
    await firstScreenshot.click()
    
    // Check if modal opens
    const modal = page.locator('[data-testid="screenshot-modal"]')
    await expect(modal).toBeVisible()
    
    // Close modal
    await page.getByRole('button', { name: 'Close' }).click()
    await expect(modal).not.toBeVisible()
  })

  test('should show related apps', async ({ page }) => {
    await page.goto('/apps')
    
    // Navigate to app detail page
    await page.locator('[data-testid="app-card"]').first().click()
    await page.waitForURL(/\/apps\/[a-zA-Z0-9]+/)

    // Scroll to related apps section
    await page.getByText('Related Apps').scrollIntoViewIfNeeded()
    
    // Check if related apps are displayed
    const relatedApps = page.locator('[data-testid="related-apps"]')
    await expect(relatedApps).toBeVisible()
    
    const relatedAppCards = relatedApps.locator('[data-testid="app-card"]')
    await expect(relatedAppCards.first()).toBeVisible()
  })

  test('should handle pagination in app listing', async ({ page }) => {
    await page.goto('/apps')
    
    // Wait for apps to load
    await page.waitForLoadState('networkidle')
    
    // Check if pagination is present (if there are enough apps)
    const pagination = page.locator('[data-testid="pagination"]')
    
    if (await pagination.isVisible()) {
      // Click on next page
      await page.getByRole('button', { name: 'Next' }).click()
      
      // Wait for new page to load
      await page.waitForLoadState('networkidle')
      
      // Verify URL changed
      await expect(page).toHaveURL(/page=2/)
      
      // Check if different apps are displayed
      const appCards = page.locator('[data-testid="app-card"]')
      await expect(appCards.first()).toBeVisible()
    }
  })

  test('should sort apps by different criteria', async ({ page }) => {
    await page.goto('/apps')
    
    // Open sort dropdown
    await page.getByText('Sort by').click()
    
    // Sort by rating
    await page.getByRole('option', { name: 'Highest Rated' }).click()
    
    // Wait for sorted results
    await page.waitForLoadState('networkidle')
    
    // Verify sorting is applied
    const appCards = page.locator('[data-testid="app-card"]')
    await expect(appCards.first()).toBeVisible()
    
    // Check if URL reflects sorting
    await expect(page).toHaveURL(/sortBy=rating/)
  })

  test('should handle empty search results', async ({ page }) => {
    await page.goto('/apps')
    
    // Search for something that doesn't exist
    const searchInput = page.getByPlaceholder('Search apps...')
    await searchInput.fill('nonexistentapp12345')
    await searchInput.press('Enter')

    // Wait for search to complete
    await page.waitForLoadState('networkidle')
    
    // Check for empty state message
    await expect(page.getByText('No apps found')).toBeVisible()
    await expect(page.getByText('Try adjusting your search')).toBeVisible()
  })

  test('should be responsive on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    await page.goto('/')
    
    // Check if mobile navigation is present
    const mobileMenu = page.getByRole('button', { name: 'Menu' })
    await expect(mobileMenu).toBeVisible()
    
    // Open mobile menu
    await mobileMenu.click()
    
    // Check if navigation items are visible in mobile menu
    await expect(page.getByRole('link', { name: 'Apps' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Auctions' })).toBeVisible()
    
    // Navigate to apps page
    await page.getByRole('link', { name: 'Apps' }).click()
    
    // Check if apps are displayed in mobile layout
    const appCards = page.locator('[data-testid="app-card"]')
    await expect(appCards.first()).toBeVisible()
    
    // Check if search is accessible on mobile
    await expect(page.getByPlaceholder('Search apps...')).toBeVisible()
  })
})