import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { CSRFProtection } from '@/lib/security';
import { securityAuditLogger } from '@/lib/security-audit';

export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Generate CSRF token
    const csrfToken = CSRFProtection.generateToken();

    // Log CSRF token generation
    await securityAuditLogger.logEvent({
      type: 'system_event',
      action: 'csrf_token_generated',
      userId: session.user?.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        tokenLength: csrfToken.length
      }
    });

    // Set CSRF token in cookie
    const response = NextResponse.json({ csrfToken });
    response.cookies.set('csrf-token', csrfToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 // 24 hours
    });

    return response;

  } catch (error) {
    console.error('CSRF token generation error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'csrf_token_generation_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to generate CSRF token' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { error: 'CSRF token is required' },
        { status: 400 }
      );
    }

    // Get session token from cookie
    const sessionToken = request.cookies.get('csrf-token')?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { error: 'Session CSRF token not found' },
        { status: 400 }
      );
    }

    // Validate CSRF token
    const isValid = CSRFProtection.validateToken(token, sessionToken);

    // Log validation attempt
    await securityAuditLogger.logEvent({
      type: 'authentication',
      action: 'csrf_token_validation',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        valid: isValid,
        tokenProvided: !!token,
        sessionTokenExists: !!sessionToken
      }
    });

    return NextResponse.json({ valid: isValid });

  } catch (error) {
    console.error('CSRF token validation error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'csrf_token_validation_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to validate CSRF token' },
      { status: 500 }
    );
  }
}