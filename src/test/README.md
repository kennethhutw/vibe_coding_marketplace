# Testing Suite Documentation

This document provides comprehensive information about the testing infrastructure for the Vibe Coding Platform.

## Overview

The testing suite is designed to ensure code quality, reliability, and maintainability through multiple layers of testing:

- **Unit Tests**: Test individual functions and utilities
- **Component Tests**: Test React components in isolation
- **Integration Tests**: Test complete workflows and API interactions
- **End-to-End Tests**: Test user journeys in a real browser environment

## Test Structure

```
src/test/
├── unit/                 # Unit tests for utilities and core logic
├── components/           # Component tests for React components
├── api/                  # API endpoint tests
├── integration/          # Integration tests for workflows
├── e2e/                  # End-to-end tests with Playwright
├── mocks/                # Mock data and handlers
├── utils/                # Test utilities and helpers
├── setup.ts              # Test environment setup
└── README.md             # This documentation
```

## Running Tests

### All Tests
```bash
npm test                  # Run all tests once
npm run test:watch        # Run tests in watch mode
npm run test:ui           # Run tests with UI interface
npm run test:coverage     # Run tests with coverage report
```

### Specific Test Suites
```bash
npm run test:unit         # Unit tests only
npm run test:component    # Component tests only
npm run test:api          # API tests only
npm run test:integration  # Integration tests only
npm run test:e2e          # End-to-end tests only
npm run test:e2e:ui       # E2E tests with UI
```

### Custom Test Runner
```bash
npx tsx src/test/test-runner.ts              # Run all tests with custom runner
npx tsx src/test/test-runner.ts unit         # Run specific test suite
npx tsx src/test/test-runner.ts --coverage   # Run with coverage
```

## Test Configuration

### Vitest Configuration
- **File**: `vitest.config.ts`
- **Environment**: jsdom for browser-like testing
- **Coverage**: v8 provider with 80% threshold
- **Setup**: Automatic test setup with mocks and utilities

### Jest Configuration
- **File**: `jest.config.js`
- **Environment**: jsdom with Next.js integration
- **Setup**: Custom setup for Next.js specific features

### Playwright Configuration
- **File**: `playwright.config.ts`
- **Browsers**: Chromium, Firefox, WebKit
- **Mobile**: iPhone and Android device testing
- **Base URL**: http://localhost:3003

## Writing Tests

### Unit Tests

```typescript
import { describe, it, expect } from 'vitest'
import { formatPrice } from '@/lib/utils'

describe('formatPrice', () => {
  it('should format USD prices correctly', () => {
    expect(formatPrice(1000, 'USD')).toBe('$1,000.00')
  })
})
```

### Component Tests

```typescript
import { render, screen } from '@/test/utils/test-utils'
import { AppCard } from '@/components/features/apps/AppCard'

describe('AppCard', () => {
  it('renders app information correctly', () => {
    const mockApp = generateMockApp()
    render(<AppCard app={mockApp} variant="grid" />)
    
    expect(screen.getByText(mockApp.title)).toBeInTheDocument()
  })
})
```

### API Tests

```typescript
import { createMocks } from 'node-mocks-http'
import handler from '@/app/api/apps/route'

describe('/api/apps', () => {
  it('should return apps list', async () => {
    const { req, res } = createMocks({ method: 'GET' })
    await handler(req, res)
    
    expect(res._getStatusCode()).toBe(200)
  })
})
```

### E2E Tests

```typescript
import { test, expect } from '@playwright/test'

test('should display homepage', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Vibe Coding Platform/)
})
```

## Test Utilities

### Mock Data Generators
- `generateMockApp()`: Creates mock app data
- `generateMockAuction()`: Creates mock auction data
- `generateMockUser()`: Creates mock user data
- `generateMockReview()`: Creates mock review data

### Test Helpers
- `mockFetch()`: Mock fetch requests
- `mockApiResponse()`: Generate API response objects
- `waitFor()`: Wait for async operations
- `mockIntersectionObserver()`: Mock intersection observer
- `mockResizeObserver()`: Mock resize observer

### Session Mocking
- `mockSession`: Regular user session
- `mockCreatorSession`: Creator user session
- `mockAdminSession`: Admin user session

## Mock Service Worker (MSW)

MSW is used to mock API requests during testing:

### Setup
- Server setup in `src/test/mocks/server.ts`
- Handlers defined in `src/test/mocks/handlers.ts`
- Automatic setup in test environment

### Usage
```typescript
import { server } from '@/test/mocks/server'
import { http, HttpResponse } from 'msw'

// Override specific endpoint for a test
server.use(
  http.get('/api/apps', () => {
    return HttpResponse.json({ apps: [] })
  })
)
```

## Coverage Requirements

The project maintains high code coverage standards:

- **Branches**: 80% minimum
- **Functions**: 80% minimum
- **Lines**: 80% minimum
- **Statements**: 80% minimum

### Coverage Reports
- **Text**: Console output during test runs
- **HTML**: Generated in `coverage/` directory
- **JSON**: Machine-readable format for CI/CD

## Continuous Integration

### GitHub Actions Workflow
- **File**: `.github/workflows/test.yml`
- **Node Versions**: 18.x, 20.x
- **Services**: MongoDB for integration tests
- **Steps**: Lint, test, coverage, security audit

### Quality Gates
1. **Test Suite**: All tests must pass
2. **Coverage**: Must meet minimum thresholds
3. **Security**: No high-severity vulnerabilities
4. **Performance**: Bundle size and performance checks

## Best Practices

### Test Organization
- Group related tests in `describe` blocks
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)
- Keep tests focused and isolated

### Mocking Strategy
- Mock external dependencies
- Use real implementations for internal code
- Mock at the boundary (API calls, external services)
- Avoid over-mocking

### Performance
- Use `vi.fn()` for function mocks
- Clean up after tests with `afterEach`
- Use `beforeEach` for common setup
- Avoid unnecessary async operations

### Debugging
- Use `test.only()` to run single tests
- Use `console.log()` for debugging (remove before commit)
- Use `screen.debug()` to inspect DOM in component tests
- Use Playwright's debug mode for E2E tests

## Common Patterns

### Testing Async Operations
```typescript
it('should handle async operations', async () => {
  const promise = asyncFunction()
  await expect(promise).resolves.toBe('expected result')
})
```

### Testing Error States
```typescript
it('should handle errors gracefully', async () => {
  mockFetch(null, false, 500)
  
  render(<Component />)
  
  await waitFor(() => {
    expect(screen.getByText('Error message')).toBeInTheDocument()
  })
})
```

### Testing User Interactions
```typescript
it('should handle user clicks', async () => {
  const mockHandler = vi.fn()
  render(<Button onClick={mockHandler}>Click me</Button>)
  
  await userEvent.click(screen.getByRole('button'))
  
  expect(mockHandler).toHaveBeenCalledTimes(1)
})
```

## Troubleshooting

### Common Issues

1. **Tests timing out**
   - Increase timeout in test configuration
   - Check for unresolved promises
   - Ensure proper cleanup

2. **Mock not working**
   - Verify mock is set up before test runs
   - Check import paths
   - Ensure mock is reset between tests

3. **Component not rendering**
   - Check for missing providers
   - Verify props are correct
   - Check for JavaScript errors

4. **E2E tests failing**
   - Ensure application is running
   - Check for timing issues
   - Verify selectors are correct

### Debug Commands
```bash
# Run specific test file
npm test -- src/test/unit/utils.test.ts

# Run tests with verbose output
npm test -- --reporter=verbose

# Run E2E tests in headed mode
npm run test:e2e -- --headed

# Generate coverage report
npm run test:coverage
```

## Contributing

When adding new features:

1. Write tests before implementation (TDD)
2. Ensure all test types are covered
3. Maintain coverage thresholds
4. Update documentation as needed
5. Run full test suite before submitting PR

### Test Checklist
- [ ] Unit tests for new utilities/functions
- [ ] Component tests for new React components
- [ ] API tests for new endpoints
- [ ] Integration tests for new workflows
- [ ] E2E tests for new user journeys
- [ ] Mock data updated as needed
- [ ] Documentation updated

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library Documentation](https://testing-library.com/)
- [Playwright Documentation](https://playwright.dev/)
- [MSW Documentation](https://mswjs.io/)
- [Jest Documentation](https://jestjs.io/)