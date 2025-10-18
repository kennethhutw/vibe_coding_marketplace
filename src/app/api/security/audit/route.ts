import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { securityAuditLogger, SecurityEventType, SecurityEventSeverity } from '@/lib/security-audit';
import { APIValidationSchemas, validateInput } from '@/lib/input-validation';

export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated and has admin role
    const session = await getServerSession();
    
    if (!session || session.user?.role !== 'admin') {
      await securityAuditLogger.logEvent({
        type: 'authorization',
        action: 'audit_access_denied',
        userId: session?.user?.id,
        ip: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
        details: {
          reason: 'Insufficient permissions for audit access',
          userRole: session?.user?.role || 'none'
        }
      });

      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    // Parse query parameters
    const url = new URL(request.url);
    const type = url.searchParams.get('type') as SecurityEventType | null;
    const severity = url.searchParams.get('severity') as SecurityEventSeverity | null;
    const userId = url.searchParams.get('userId');
    const ip = url.searchParams.get('ip');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    // Validate limit
    if (limit > 1000) {
      return NextResponse.json(
        { error: 'Limit cannot exceed 1000' },
        { status: 400 }
      );
    }

    // Build criteria
    const criteria: any = { limit };

    if (type) criteria.type = type;
    if (severity) criteria.severity = severity;
    if (userId) criteria.userId = userId;
    if (ip) criteria.ip = ip;

    if (startDate || endDate) {
      criteria.timeRange = {};
      if (startDate) criteria.timeRange.start = new Date(startDate);
      if (endDate) criteria.timeRange.end = new Date(endDate);
    }

    // Get events
    const events = securityAuditLogger.getEvents(criteria);

    // Log audit access
    await securityAuditLogger.logEvent({
      type: 'data_access',
      action: 'security_audit_accessed',
      userId: session.user.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        criteria,
        eventCount: events.length
      }
    });

    return NextResponse.json({
      success: true,
      events,
      count: events.length
    });

  } catch (error) {
    console.error('Security audit retrieval error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'audit_retrieval_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to retrieve audit events' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check if user is authenticated and has admin role
    const session = await getServerSession();
    
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { eventId, action } = body;

    if (!eventId || !action) {
      return NextResponse.json(
        { error: 'Event ID and action are required' },
        { status: 400 }
      );
    }

    let result = false;

    switch (action) {
      case 'resolve':
        result = securityAuditLogger.resolveEvent(eventId, session.user.id);
        break;
      
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    if (!result) {
      return NextResponse.json(
        { error: 'Event not found or action failed' },
        { status: 404 }
      );
    }

    // Log the action
    await securityAuditLogger.logEvent({
      type: 'system_event',
      action: `audit_event_${action}`,
      userId: session.user.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        targetEventId: eventId,
        action
      }
    });

    return NextResponse.json({
      success: true,
      message: `Event ${action}d successfully`
    });

  } catch (error) {
    console.error('Security audit action error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'audit_action_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to perform audit action' },
      { status: 500 }
    );
  }
}