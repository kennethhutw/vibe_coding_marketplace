import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function adminMiddleware(request: NextRequest) {
  const token = await getToken({ req: request })

  // Check if user is authenticated and has admin role
  if (!token || token.role !== 'admin') {
    // If it's an API request, return JSON error
    if (request.nextUrl.pathname.startsWith('/api/admin')) {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            code: 'UNAUTHORIZED', 
            message: 'Admin access required' 
          } 
        },
        { status: 403 }
      )
    }

    // For page requests, redirect to signin
    const signInUrl = new URL('/signin', request.url)
    signInUrl.searchParams.set('callbackUrl', request.nextUrl.pathname)
    return NextResponse.redirect(signInUrl)
  }

  return NextResponse.next()
}

export function withAdminAuth(handler: Function) {
  return async (request: NextRequest, context?: any) => {
    const token = await getToken({ req: request })

    if (!token || token.role !== 'admin') {
      return NextResponse.json(
        { 
          success: false, 
          error: { 
            code: 'UNAUTHORIZED', 
            message: 'Admin access required' 
          } 
        },
        { status: 403 }
      )
    }

    return handler(request, context)
  }
}