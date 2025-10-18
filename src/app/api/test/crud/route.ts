import { NextRequest } from 'next/server'
import { withErrorHandler, createSuccessResponse } from '@/lib/api-handler'
import { runAllCRUDTests } from '@/lib/test-crud'

// GET /api/test/crud - Run CRUD tests (development only)
export const GET = withErrorHandler(async (req: NextRequest) => {
  // Only allow in development environment
  if (process.env.NODE_ENV === 'production') {
    return createSuccessResponse({ 
      message: 'Tests are disabled in production' 
    })
  }

  console.log('Starting CRUD tests...')
  const results = await runAllCRUDTests()
  
  return createSuccessResponse({
    message: 'CRUD tests completed',
    results: results.results,
    allPassed: results.allPassed,
    timestamp: new Date().toISOString()
  })
})