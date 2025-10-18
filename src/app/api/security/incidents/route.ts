import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { securityAuditLogger, SecurityEventSeverity } from '@/lib/security-audit';
import { APIValidationSchemas, validateInput } from '@/lib/input-validation';

// Security incident interface
interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  category: 'data_breach' | 'unauthorized_access' | 'malware' | 'phishing' | 'ddos' | 'other';
  affectedSystems: string[];
  reportedBy: string;
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  timeline: Array<{
    timestamp: Date;
    action: string;
    user: string;
    details: string;
  }>;
  evidence: Array<{
    type: 'log' | 'screenshot' | 'file' | 'network_trace';
    description: string;
    url?: string;
    metadata?: any;
  }>;
  impact: {
    usersAffected: number;
    dataCompromised: boolean;
    serviceDisruption: boolean;
    financialImpact?: number;
  };
  response: {
    containmentActions: string[];
    investigationFindings: string[];
    remediationSteps: string[];
    preventionMeasures: string[];
  };
}

// In-memory storage for demo (in production, use database)
const incidents: SecurityIncident[] = [];

export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated and has admin role
    const session = await getServerSession();
    
    if (!session || session.user?.role !== 'admin') {
      await securityAuditLogger.logEvent({
        type: 'authorization',
        action: 'incident_access_denied',
        userId: session?.user?.id,
        ip: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
        details: {
          reason: 'Insufficient permissions for incident access',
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
    const status = url.searchParams.get('status');
    const severity = url.searchParams.get('severity');
    const category = url.searchParams.get('category');
    const limit = parseInt(url.searchParams.get('limit') || '50');

    // Filter incidents
    let filteredIncidents = [...incidents];

    if (status) {
      filteredIncidents = filteredIncidents.filter(i => i.status === status);
    }

    if (severity) {
      filteredIncidents = filteredIncidents.filter(i => i.severity === severity);
    }

    if (category) {
      filteredIncidents = filteredIncidents.filter(i => i.category === category);
    }

    // Sort by creation date (newest first)
    filteredIncidents.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    // Apply limit
    filteredIncidents = filteredIncidents.slice(0, limit);

    // Generate statistics
    const stats = {
      total: incidents.length,
      byStatus: {
        open: incidents.filter(i => i.status === 'open').length,
        investigating: incidents.filter(i => i.status === 'investigating').length,
        resolved: incidents.filter(i => i.status === 'resolved').length,
        closed: incidents.filter(i => i.status === 'closed').length
      },
      bySeverity: {
        low: incidents.filter(i => i.severity === 'low').length,
        medium: incidents.filter(i => i.severity === 'medium').length,
        high: incidents.filter(i => i.severity === 'high').length,
        critical: incidents.filter(i => i.severity === 'critical').length
      },
      averageResolutionTime: calculateAverageResolutionTime(incidents)
    };

    // Log incident access
    await securityAuditLogger.logEvent({
      type: 'data_access',
      action: 'security_incidents_accessed',
      userId: session.user.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        filters: { status, severity, category },
        resultCount: filteredIncidents.length
      }
    });

    return NextResponse.json({
      success: true,
      incidents: filteredIncidents,
      stats,
      count: filteredIncidents.length
    });

  } catch (error) {
    console.error('Security incidents retrieval error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'incidents_retrieval_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to retrieve security incidents' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check if user is authenticated
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Validate incident data
    const validation = validateIncidentData(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Invalid incident data', details: validation.errors },
        { status: 400 }
      );
    }

    // Create new incident
    const incident: SecurityIncident = {
      id: generateIncidentId(),
      title: body.title,
      description: body.description,
      severity: body.severity,
      status: 'open',
      category: body.category,
      affectedSystems: body.affectedSystems || [],
      reportedBy: session.user.id,
      createdAt: new Date(),
      updatedAt: new Date(),
      timeline: [{
        timestamp: new Date(),
        action: 'incident_created',
        user: session.user.id,
        details: 'Security incident reported'
      }],
      evidence: body.evidence || [],
      impact: {
        usersAffected: body.impact?.usersAffected || 0,
        dataCompromised: body.impact?.dataCompromised || false,
        serviceDisruption: body.impact?.serviceDisruption || false,
        financialImpact: body.impact?.financialImpact
      },
      response: {
        containmentActions: [],
        investigationFindings: [],
        remediationSteps: [],
        preventionMeasures: []
      }
    };

    // Store incident
    incidents.push(incident);

    // Log incident creation
    await securityAuditLogger.logEvent({
      type: 'security_violation',
      severity: mapSeverityToAuditSeverity(incident.severity),
      action: 'security_incident_created',
      userId: session.user.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        incidentId: incident.id,
        title: incident.title,
        severity: incident.severity,
        category: incident.category,
        affectedSystems: incident.affectedSystems
      }
    });

    // Auto-assign based on severity
    if (incident.severity === 'critical' || incident.severity === 'high') {
      // In a real implementation, this would notify security team
      console.log(`[SECURITY ALERT] High/Critical incident created: ${incident.id}`);
    }

    return NextResponse.json({
      success: true,
      incident: {
        id: incident.id,
        title: incident.title,
        severity: incident.severity,
        status: incident.status,
        createdAt: incident.createdAt
      },
      message: 'Security incident created successfully'
    });

  } catch (error) {
    console.error('Security incident creation error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'incident_creation_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to create security incident' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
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
    const { incidentId, updates } = body;

    if (!incidentId) {
      return NextResponse.json(
        { error: 'Incident ID is required' },
        { status: 400 }
      );
    }

    // Find incident
    const incidentIndex = incidents.findIndex(i => i.id === incidentId);
    if (incidentIndex === -1) {
      return NextResponse.json(
        { error: 'Incident not found' },
        { status: 404 }
      );
    }

    const incident = incidents[incidentIndex];
    const oldStatus = incident.status;

    // Update incident
    if (updates.status) incident.status = updates.status;
    if (updates.assignedTo) incident.assignedTo = updates.assignedTo;
    if (updates.severity) incident.severity = updates.severity;
    if (updates.response) {
      incident.response = { ...incident.response, ...updates.response };
    }

    incident.updatedAt = new Date();

    // Add timeline entry
    incident.timeline.push({
      timestamp: new Date(),
      action: 'incident_updated',
      user: session.user.id,
      details: `Incident updated: ${Object.keys(updates).join(', ')}`
    });

    // Handle status changes
    if (updates.status && updates.status !== oldStatus) {
      if (updates.status === 'resolved' || updates.status === 'closed') {
        incident.resolvedAt = new Date();
      }

      incident.timeline.push({
        timestamp: new Date(),
        action: 'status_changed',
        user: session.user.id,
        details: `Status changed from ${oldStatus} to ${updates.status}`
      });
    }

    // Log incident update
    await securityAuditLogger.logEvent({
      type: 'system_event',
      action: 'security_incident_updated',
      userId: session.user.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        incidentId,
        updates: Object.keys(updates),
        oldStatus,
        newStatus: incident.status
      }
    });

    return NextResponse.json({
      success: true,
      incident: {
        id: incident.id,
        status: incident.status,
        updatedAt: incident.updatedAt
      },
      message: 'Security incident updated successfully'
    });

  } catch (error) {
    console.error('Security incident update error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'incident_update_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to update security incident' },
      { status: 500 }
    );
  }
}

function validateIncidentData(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.title || data.title.length < 5) {
    errors.push('Title must be at least 5 characters long');
  }

  if (!data.description || data.description.length < 20) {
    errors.push('Description must be at least 20 characters long');
  }

  if (!['low', 'medium', 'high', 'critical'].includes(data.severity)) {
    errors.push('Invalid severity level');
  }

  if (!['data_breach', 'unauthorized_access', 'malware', 'phishing', 'ddos', 'other'].includes(data.category)) {
    errors.push('Invalid incident category');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function generateIncidentId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `INC-${timestamp}-${random}`.toUpperCase();
}

function mapSeverityToAuditSeverity(severity: string): SecurityEventSeverity {
  const mapping: Record<string, SecurityEventSeverity> = {
    low: SecurityEventSeverity.LOW,
    medium: SecurityEventSeverity.MEDIUM,
    high: SecurityEventSeverity.HIGH,
    critical: SecurityEventSeverity.CRITICAL
  };
  
  return mapping[severity] || SecurityEventSeverity.MEDIUM;
}

function calculateAverageResolutionTime(incidents: SecurityIncident[]): number {
  const resolvedIncidents = incidents.filter(i => i.resolvedAt);
  
  if (resolvedIncidents.length === 0) return 0;

  const totalTime = resolvedIncidents.reduce((sum, incident) => {
    const resolutionTime = incident.resolvedAt!.getTime() - incident.createdAt.getTime();
    return sum + resolutionTime;
  }, 0);

  return Math.round(totalTime / resolvedIncidents.length / (1000 * 60 * 60)); // Hours
}