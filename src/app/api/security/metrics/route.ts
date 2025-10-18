import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { securityAuditLogger } from '@/lib/security-audit';

export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated and has admin role
    const session = await getServerSession();
    
    if (!session || session.user?.role !== 'admin') {
      await securityAuditLogger.logEvent({
        type: 'authorization',
        action: 'metrics_access_denied',
        userId: session?.user?.id,
        ip: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
        details: {
          reason: 'Insufficient permissions for metrics access',
          userRole: session?.user?.role || 'none'
        }
      });

      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    // Parse query parameters for time range
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    let timeRange: { start: Date; end: Date } | undefined;

    if (startDate && endDate) {
      timeRange = {
        start: new Date(startDate),
        end: new Date(endDate)
      };
    } else {
      // Default to last 24 hours
      timeRange = {
        start: new Date(Date.now() - 24 * 60 * 60 * 1000),
        end: new Date()
      };
    }

    // Get security metrics
    const metrics = securityAuditLogger.getMetrics(timeRange);

    // Calculate additional metrics
    const additionalMetrics = {
      // Risk assessment
      riskLevel: calculateOverallRiskLevel(metrics),
      
      // Trend analysis
      trends: {
        eventsPerHour: calculateEventsPerHour(metrics),
        topThreats: identifyTopThreats(metrics),
        securityScore: calculateSecurityScore(metrics)
      },

      // Recommendations
      recommendations: generateSecurityRecommendations(metrics)
    };

    // Log metrics access
    await securityAuditLogger.logEvent({
      type: 'data_access',
      action: 'security_metrics_accessed',
      userId: session.user.id,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        timeRange,
        totalEvents: metrics.totalEvents
      }
    });

    return NextResponse.json({
      success: true,
      metrics: {
        ...metrics,
        ...additionalMetrics
      }
    });

  } catch (error) {
    console.error('Security metrics retrieval error:', error);
    
    await securityAuditLogger.logEvent({
      type: 'error',
      action: 'metrics_retrieval_failed',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });

    return NextResponse.json(
      { error: 'Failed to retrieve security metrics' },
      { status: 500 }
    );
  }
}

function calculateOverallRiskLevel(metrics: any): 'low' | 'medium' | 'high' | 'critical' {
  const { averageRiskScore, eventsBySeverity } = metrics;
  
  // Check for critical events
  if (eventsBySeverity.critical > 0) {
    return 'critical';
  }
  
  // Check average risk score
  if (averageRiskScore >= 70) {
    return 'high';
  } else if (averageRiskScore >= 40) {
    return 'medium';
  } else {
    return 'low';
  }
}

function calculateEventsPerHour(metrics: any): number {
  const { totalEvents, timeRange } = metrics;
  const hours = (timeRange.end.getTime() - timeRange.start.getTime()) / (1000 * 60 * 60);
  return Math.round(totalEvents / Math.max(hours, 1));
}

function identifyTopThreats(metrics: any): Array<{ type: string; count: number; severity: string }> {
  const { eventsByType, eventsBySeverity } = metrics;
  
  const threats = Object.entries(eventsByType)
    .filter(([type, count]) => type === 'suspicious_activity' || type === 'security_violation')
    .map(([type, count]) => ({
      type,
      count: count as number,
      severity: count > 10 ? 'high' : count > 5 ? 'medium' : 'low'
    }))
    .sort((a, b) => b.count - a.count);

  return threats.slice(0, 5);
}

function calculateSecurityScore(metrics: any): number {
  const { totalEvents, eventsBySeverity, averageRiskScore } = metrics;
  
  let score = 100;
  
  // Deduct points for high-severity events
  score -= eventsBySeverity.critical * 20;
  score -= eventsBySeverity.high * 10;
  score -= eventsBySeverity.medium * 5;
  
  // Deduct points for high average risk score
  if (averageRiskScore > 50) {
    score -= (averageRiskScore - 50);
  }
  
  // Deduct points for high event volume
  if (totalEvents > 100) {
    score -= Math.min((totalEvents - 100) / 10, 20);
  }
  
  return Math.max(Math.min(score, 100), 0);
}

function generateSecurityRecommendations(metrics: any): string[] {
  const recommendations: string[] = [];
  const { eventsBySeverity, topRiskyIPs, averageRiskScore } = metrics;
  
  if (eventsBySeverity.critical > 0) {
    recommendations.push('Immediate attention required: Critical security events detected');
  }
  
  if (eventsBySeverity.high > 5) {
    recommendations.push('Review and investigate high-severity security events');
  }
  
  if (topRiskyIPs.length > 0) {
    recommendations.push(`Consider blocking or monitoring IP addresses with high risk scores`);
  }
  
  if (averageRiskScore > 60) {
    recommendations.push('Overall risk level is elevated - review security policies');
  }
  
  if (eventsBySeverity.suspicious_activity > 10) {
    recommendations.push('High suspicious activity detected - consider tightening security controls');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('Security posture appears healthy - continue monitoring');
  }
  
  return recommendations;
}