// import { NextRequest, NextResponse } from 'next/server'
// import { getToken } from 'next-auth/jwt'
// import { SecurityMiddleware } from './src/lib/security-middleware'
// import { RateLimiters, createRateLimitMiddleware } from './src/lib/rate-limit'
// import { SecurityHeaders, SecurityAudit } from './src/lib/security'
// import { securityAuditLogger } from './src/lib/security-audit'

// // Security middleware configuration for different route patterns
// interface RouteSecurityConfig {
//   enableCSRF?: boolean;
//   requireAuth?: boolean;
//   rateLimitLimit?: number;
//   allowedMethods?: string[];
//   allowedRoles?: string[];
//   enableAuditLogging?: boolean;
// }

// const ROUTE_SECURITY_CONFIG: Record<string, RouteSecurityConfig> = {
//   // Public API routes (no auth required)
//   '/api/apps': {
//     enableCSRF: false,
//     requireAuth: false,
//     rateLimitLimit: 200,
//     allowedMethods: ['GET']
//   },
  
//   '/api/search': {
//     enableCSRF: false,
//     requireAuth: false,
//     rateLimitLimit: 300,
//     allowedMethods: ['GET']
//   },

//   '/api/auctions': {
//     enableCSRF: false,
//     requireAuth: false,
//     rateLimitLimit: 150,
//     allowedMethods: ['GET']
//   },

//   // Authentication routes
//   '/api/auth': {
//     enableCSRF: false,
//     requireAuth: false,
//     rateLimitLimit: 50,
//     allowedMethods: ['GET', 'POST']
//   },

//   // User routes (require authentication)
//   '/api/user': {
//     requireAuth: true,
//     rateLimitLimit: 100,
//     allowedMethods: ['GET', 'POST', 'PUT', 'DELETE']
//   },

//   // Creator routes
//   '/api/creator': {
//     requireAuth: true,
//     allowedRoles: ['creator', 'admin'],
//     rateLimitLimit: 75,
//     allowedMethods: ['GET', 'POST', 'PUT', 'DELETE']
//   },

//   // Admin routes
//   '/api/admin': {
//     requireAuth: true,
//     allowedRoles: ['admin'],
//     rateLimitLimit: 50,
//     allowedMethods: ['GET', 'POST', 'PUT', 'DELETE']
//   },

//   // Payment routes (high security)
//   '/api/payments': {
//     requireAuth: true,
//     rateLimitLimit: 20,
//     allowedMethods: ['POST', 'GET'],
//     enableAuditLogging: true
//   },

//   // Security routes
//   '/api/security': {
//     requireAuth: true,
//     allowedRoles: ['admin'],
//     rateLimitLimit: 30,
//     allowedMethods: ['GET', 'POST']
//   },

//   // File upload routes
//   '/api/upload': {
//     requireAuth: true,
//     rateLimitLimit: 10,
//     allowedMethods: ['POST']
//   }
// }

// // Initialize security middleware
// const securityMiddleware = new SecurityMiddleware({
//   enableCSRF: process.env.NODE_ENV === 'production',
//   enableRateLimit: true,
//   enableSecurityHeaders: true,
//   enableInputValidation: true,
//   enableAuditLogging: true,
//   enableSuspiciousActivityDetection: true,
//   trustedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000']
// })

// export default async function middleware(request: NextRequest) {

//   // Skip middleware for static files and Next.js internals
//   if (
//     pathname.startsWith('/_next') ||
//     pathname.startsWith('/static') ||
//     pathname.includes('.') ||
//     pathname === '/favicon.ico'
//   ) {
//     return NextResponse.next()
//   }

//   try {
//     // Apply security middleware
//     const securityResult = await securityMiddleware.process(request)
    
//     if (securityResult && securityResult.status !== 200) {
//       return securityResult
//     }

//     // Apply API-specific security for /api routes
//     if (pathname.startsWith('/api')) {
//       return await handleAPIRoute(request)
//     }

//     // For non-API routes, apply security headers
//     const response = NextResponse.next()
//     const securityHeaders = SecurityHeaders.getSecurityHeaders()
    
//     Object.entries(securityHeaders).forEach(([key, value]) => {
//       response.headers.set(key, value)
//     })

//     return response

//   } catch (error) {
//     console.error('Middleware error:', error)
    
//     // Log middleware error
//     await securityAuditLogger.logEvent({
//       type: 'error',
//       action: 'middleware_error',
//       ip: getClientIP(request),
//       userAgent: request.headers.get('user-agent') || 'unknown',
//       details: {
//         error: error instanceof Error ? error.message : 'Unknown error',
//         path: request.nextUrl.pathname,
//         method: request.method
//       }
//     })
//   }
// }
// function getClientIP(request: NextRequest): string {
//   return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
//          request.headers.get('x-real-ip') ||
//          'unknown'
// }

// async function handleAPIRoute(request: NextRequest) {
//   const { pathname } = request.nextUrl

//   // Find matching security configuration
//   let config: RouteSecurityConfig = {
//     requireAuth: true,
//     rateLimitLimit: 100,
//     allowedMethods: ['GET', 'POST', 'PUT', 'DELETE']
//   }
//   let matchedRoute = ''

//   for (const [route, routeConfig] of Object.entries(ROUTE_SECURITY_CONFIG)) {
//     if (pathname.startsWith(route)) {
//       config = routeConfig
//       matchedRoute = route
//       break
//     }
//   }

//   // Check allowed methods
//   if (config.allowedMethods && !config.allowedMethods.includes(request.method)) {
//     return NextResponse.json(
//       { error: 'Method not allowed' },
//       { status: 405 }
//     )
//   }

//   // Apply rate limiting based on route
//   let rateLimiter = RateLimiters.api
//   if (pathname.startsWith('/api/auth/')) {
//     rateLimiter = RateLimiters.auth
//   } else if (pathname.includes('/bid')) {
//     rateLimiter = RateLimiters.bidding
//   } else if (pathname.includes('/upload')) {
//     rateLimiter = RateLimiters.upload
//   } else if (pathname.includes('/search')) {
//     rateLimiter = RateLimiters.search
//   } else if (pathname.includes('/payment')) {
//     rateLimiter = RateLimiters.payment
//   }

//   const rateLimitMiddleware = createRateLimitMiddleware(rateLimiter)
//   const rateLimitResult = await rateLimitMiddleware(request)

//   if (rateLimitResult instanceof Response) {
//     return rateLimitResult
//   }

//   // Check authentication if required
//   if (config.requireAuth) {
//     const token = await getToken({ 
//       req: request,
//       secret: process.env.NEXTAUTH_SECRET 
//     })

//     if (!token) {
//       await securityAuditLogger.logEvent({
//         type: 'authentication',
//         action: 'auth_required_missing_token',
//         ip: getClientIP(request),
//         userAgent: request.headers.get('user-agent') || 'unknown',
//         details: {
//           path: pathname,
//           method: request.method
//         }
//       })

//       return NextResponse.json(
//         { error: 'Authentication required' },
//         { status: 401 }
//       )
//     }

//     // Check role-based access
//     if (config.allowedRoles && config.allowedRoles.length > 0) {
//       const userRole = token.role as string
      
//       if (!config.allowedRoles.includes(userRole)) {
//         await securityAuditLogger.logEvent({
//           type: 'authorization',
//           action: 'access_denied_insufficient_role',
//           userId: token.id as string,
//           ip: getClientIP(request),
//           userAgent: request.headers.get('user-agent') || 'unknown',
//           details: {
//             userRole,
//             requiredRoles: config.allowedRoles,
//             path: pathname,
//             method: request.method
//           }
//         })

//         return NextResponse.json(
//           { error: 'Insufficient permissions' },
//           { status: 403 }
//         )
//       }
//     }
//   }

//   // Log high-security route access
//   if (config.enableAuditLogging || matchedRoute.includes('admin') || matchedRoute.includes('payment')) {
//     await securityAuditLogger.logEvent({
//       type: 'data_access',
//       action: 'high_security_route_access',
//       userId: config.requireAuth ? 'authenticated' : undefined,
//       ip: getClientIP(request),
//       userAgent: request.headers.get('user-agent') || 'unknown',
//       resource: pathname,
//       details: {
//         path: pathname,
//         method: request.method,
//         matchedRoute
//       }
//     })
//   }

//   // Continue to the API route
//   const response = NextResponse.next()
  
//   // Add rate limit headers if available
//   if (rateLimitResult && 'headers' in rateLimitResult) {
//     Object.entries(rateLimitResult.headers).forEach(([key, value]) => {
//       response.headers.set(key, value)
//     })
//   }

//   return response
// }

// // Configure which paths the middleware should run on
// export const config = {
//   matcher: [
//     /*
//      * Match all request paths except for the ones starting with:
//      * - _next/static (static files)
//      * - _next/image (image optimization files)
//      * - favicon.ico (favicon file)
//      * - public folder
//      */
//     '/((?!_next/static|_next/image|favicon.ico|public/).*)',
//   ],
// }
