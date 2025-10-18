import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { AppError, ErrorCodes } from './errors'
import { ApiResponse } from '@/types'

export type ApiHandler = (
  req: NextRequest,
  context?: { params: any }
) => Promise<NextResponse>

export function withErrorHandler(handler: ApiHandler): ApiHandler {
  return async (req: NextRequest, context?: { params: any }) => {
    try {
      return await handler(req, context)
    } catch (error) {
      console.error('API Error:', error)

      if (error instanceof AppError) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: error.code,
            message: error.message
          }
        }
        return NextResponse.json(response, { status: error.statusCode })
      }

      // Handle Mongoose validation errors
      if (error instanceof Error && error.name === 'ValidationError') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: ErrorCodes.VALIDATION_ERROR,
            message: error.message
          }
        }
        return NextResponse.json(response, { status: 400 })
      }

      // Handle Mongoose cast errors
      if (error instanceof Error && error.name === 'CastError') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: ErrorCodes.VALIDATION_ERROR,
            message: 'Invalid ID format'
          }
        }
        return NextResponse.json(response, { status: 400 })
      }

      // Handle duplicate key errors
      if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: ErrorCodes.CONFLICT,
            message: 'Resource already exists'
          }
        }
        return NextResponse.json(response, { status: 409 })
      }

      // Unexpected errors
      const response: ApiResponse = {
        success: false,
        error: {
          code: ErrorCodes.INTERNAL_SERVER_ERROR,
          message: 'An unexpected error occurred'
        }
      }
      return NextResponse.json(response, { status: 500 })
    }
  }
}

export function withAuth(handler: ApiHandler, requiredRole?: string): ApiHandler {
  return withErrorHandler(async (req: NextRequest, context?: { params: any }) => {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: ErrorCodes.AUTHENTICATION_ERROR,
          message: 'Authentication required'
        }
      }
      return NextResponse.json(response, { status: 401 })
    }

    if (requiredRole && session.user.role !== requiredRole && session.user.role !== 'admin') {
      const response: ApiResponse = {
        success: false,
        error: {
          code: ErrorCodes.AUTHORIZATION_ERROR,
          message: 'Insufficient permissions'
        }
      }
      return NextResponse.json(response, { status: 403 })
    }

    // Add user to request context
    ;(req as any).user = session.user

    return handler(req, context)
  })
}

export function createSuccessResponse<T>(data: T, status: number = 200): NextResponse {
  const response: ApiResponse<T> = {
    success: true,
    data
  }
  return NextResponse.json(response, { status })
}

export function createErrorResponse(
  code: string,
  message: string,
  status: number = 400
): NextResponse {
  const response: ApiResponse = {
    success: false,
    error: { code, message }
  }
  return NextResponse.json(response, { status })
}