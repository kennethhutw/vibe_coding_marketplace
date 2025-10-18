#!/usr/bin/env tsx

/**
 * Security Implementation Verification Script
 * 
 * This script verifies that all security features from task 21 are properly implemented:
 * 1. Input validation and SQL injection prevention
 * 2. CSRF and XSS protection mechanisms
 * 3. Data encryption and privacy protection
 * 4. API rate limiting and abuse prevention
 * 5. Security audit and logging system
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

interface VerificationResult {
  feature: string;
  implemented: boolean;
  details: string[];
  issues: string[];
}

class SecurityVerifier {
  private results: VerificationResult[] = [];
  private projectRoot: string;

  constructor() {
    this.projectRoot = process.cwd();
  }

  async verify(): Promise<void> {
    console.log('🔒 Starting Security Implementation Verification...\n');

    // Verify each security feature
    await this.verifyInputValidation();
    await this.verifyCSRFXSSProtection();
    await this.verifyDataEncryption();
    await this.verifyRateLimiting();
    await this.verifySecurityAudit();
    await this.verifySecurityMiddleware();
    await this.verifySecurityAPIs();
    await this.verifySecurityTests();
    await this.verifyEnvironmentSecurity();

    // Generate report
    this.generateReport();
  }

  private async verifyInputValidation(): Promise<void> {
    const feature = 'Input Validation and SQL Injection Prevention';
    const details: string[] = [];
    const issues: string[] = [];

    try {
      // Check input validation library
      const inputValidationPath = path.join(this.projectRoot, 'src/lib/input-validation.ts');
      if (fs.existsSync(inputValidationPath)) {
        const content = fs.readFileSync(inputValidationPath, 'utf8');
        
        if (content.includes('SQL_INJECTION_PATTERNS')) {
          details.push('✓ SQL injection pattern detection implemented');
        } else {
          issues.push('✗ SQL injection patterns not found');
        }

        if (content.includes('XSS_PATTERNS')) {
          details.push('✓ XSS pattern detection implemented');
        } else {
          issues.push('✗ XSS patterns not found');
        }

        if (content.includes('validateAndSanitizeInput')) {
          details.push('✓ Input sanitization function implemented');
        } else {
          issues.push('✗ Input sanitization function not found');
        }

        if (content.includes('SecurityValidationSchemas')) {
          details.push('✓ Security validation schemas defined');
        } else {
          issues.push('✗ Security validation schemas not found');
        }
      } else {
        issues.push('✗ Input validation library not found');
      }

      this.results.push({
        feature,
        implemented: issues.length === 0,
        details,
        issues
      });
    } catch (error) {
      this.results.push({
        feature,
        implemented: false,
        details,
        issues: [`Error verifying input validation: ${error}`]
      });
    }
  }

  private async verifyCSRFXSSProtection(): Promise<void> {
    const feature = 'CSRF and XSS Protection';
    const details: string[] = [];
    const issues: string[] = [];

    try {
      // Check security library
      const securityPath = path.join(this.projectRoot, 'src/lib/security.ts');
      if (fs.existsSync(securityPath)) {
        const content = fs.readFileSync(securityPath, 'utf8');
        
        if (content.includes('CSRFProtection')) {
          details.push('✓ CSRF protection class implemented');
        } else {
          issues.push('✗ CSRF protection class not found');
        }

        if (content.includes('SecurityHeaders')) {
          details.push('✓ Security headers utility implemented');
        } else {
          issues.push('✗ Security headers utility not found');
        }

        if (content.includes('InputSanitizer')) {
          details.push('✓ Input sanitizer implemented');
        } else {
          issues.push('✗ Input sanitizer not found');
        }

        if (content.includes('Content-Security-Policy')) {
          details.push('✓ Content Security Policy configured');
        } else {
          issues.push('✗ Content Security Policy not configured');
        }
      } else {
        issues.push('✗ Security library not found');
      }

      // Check CSRF token API
      const csrfAPIPath = path.join(this.projectRoot, 'src/app/api/security/csrf-token/route.ts');
      if (fs.existsSync(csrfAPIPath)) {
        details.push('✓ CSRF token API endpoint implemented');
      } else {
        issues.push('✗ CSRF token API endpoint not found');
      }

      this.results.push({
        feature,
        implemented: issues.length === 0,
        details,
        issues
      });
    } catch (error) {
      this.results.push({
        feature,
        implemented: false,
        details,
        issues: [`Error verifying CSRF/XSS protection: ${error}`]
      });
    }
  }

  private async verifyDataEncryption(): Promise<void> {
    const feature = 'Data Encryption and Privacy Protection';
    const details: string[] = [];
    const issues: string[] = [];

    try {
      // Check data encryption
      const securityPath = path.join(this.projectRoot, 'src/lib/security.ts');
      if (fs.existsSync(securityPath)) {
        const content = fs.readFileSync(securityPath, 'utf8');
        
        if (content.includes('DataEncryption')) {
          details.push('✓ Data encryption class implemented');
        } else {
          issues.push('✗ Data encryption class not found');
        }

        if (content.includes('aes-256-gcm')) {
          details.push('✓ AES-256-GCM encryption algorithm used');
        } else {
          issues.push('✗ Strong encryption algorithm not configured');
        }
      }

      // Check data protection framework
      const dataProtectionPath = path.join(this.projectRoot, 'src/lib/data-protection.ts');
      if (fs.existsSync(dataProtectionPath)) {
        const content = fs.readFileSync(dataProtectionPath, 'utf8');
        
        if (content.includes('DataProtectionManager')) {
          details.push('✓ Data protection manager implemented');
        } else {
          issues.push('✗ Data protection manager not found');
        }

        if (content.includes('DataClassification')) {
          details.push('✓ Data classification system implemented');
        } else {
          issues.push('✗ Data classification system not found');
        }

        if (content.includes('PIIType')) {
          details.push('✓ PII type identification implemented');
        } else {
          issues.push('✗ PII type identification not found');
        }

        if (content.includes('gdpr')) {
          details.push('✓ GDPR compliance tools implemented');
        } else {
          issues.push('✗ GDPR compliance tools not found');
        }
      } else {
        issues.push('✗ Data protection library not found');
      }

      this.results.push({
        feature,
        implemented: issues.length === 0,
        details,
        issues
      });
    } catch (error) {
      this.results.push({
        feature,
        implemented: false,
        details,
        issues: [`Error verifying data encryption: ${error}`]
      });
    }
  }

  private async verifyRateLimiting(): Promise<void> {
    const feature = 'API Rate Limiting and Abuse Prevention';
    const details: string[] = [];
    const issues: string[] = [];

    try {
      // Check rate limiting library
      const rateLimitPath = path.join(this.projectRoot, 'src/lib/rate-limit.ts');
      if (fs.existsSync(rateLimitPath)) {
        const content = fs.readFileSync(rateLimitPath, 'utf8');
        
        if (content.includes('RateLimiter')) {
          details.push('✓ Rate limiter class implemented');
        } else {
          issues.push('✗ Rate limiter class not found');
        }

        if (content.includes('RateLimiters')) {
          details.push('✓ Predefined rate limiters configured');
        } else {
          issues.push('✗ Predefined rate limiters not found');
        }

        if (content.includes('UserRateLimiter')) {
          details.push('✓ User-specific rate limiting implemented');
        } else {
          issues.push('✗ User-specific rate limiting not found');
        }

        if (content.includes('createRateLimitMiddleware')) {
          details.push('✓ Rate limit middleware factory implemented');
        } else {
          issues.push('✗ Rate limit middleware factory not found');
        }
      } else {
        issues.push('✗ Rate limiting library not found');
      }

      // Check middleware integration
      const middlewarePath = path.join(this.projectRoot, 'middleware.ts');
      if (fs.existsSync(middlewarePath)) {
        const content = fs.readFileSync(middlewarePath, 'utf8');
        
        if (content.includes('RateLimiters')) {
          details.push('✓ Rate limiting integrated in middleware');
        } else {
          issues.push('✗ Rate limiting not integrated in middleware');
        }
      }

      this.results.push({
        feature,
        implemented: issues.length === 0,
        details,
        issues
      });
    } catch (error) {
      this.results.push({
        feature,
        implemented: false,
        details,
        issues: [`Error verifying rate limiting: ${error}`]
      });
    }
  }

  private async verifySecurityAudit(): Promise<void> {
    const feature = 'Security Audit and Logging System';
    const details: string[] = [];
    const issues: string[] = [];

    try {
      // Check security audit library
      const auditPath = path.join(this.projectRoot, 'src/lib/security-audit.ts');
      if (fs.existsSync(auditPath)) {
        const content = fs.readFileSync(auditPath, 'utf8');
        
        if (content.includes('SecurityAuditLogger')) {
          details.push('✓ Security audit logger implemented');
        } else {
          issues.push('✗ Security audit logger not found');
        }

        if (content.includes('SecurityEventType')) {
          details.push('✓ Security event types defined');
        } else {
          issues.push('✗ Security event types not found');
        }

        if (content.includes('calculateRiskScore')) {
          details.push('✓ Risk scoring algorithm implemented');
        } else {
          issues.push('✗ Risk scoring algorithm not found');
        }

        if (content.includes('detectThreats')) {
          details.push('✓ Threat detection implemented');
        } else {
          issues.push('✗ Threat detection not found');
        }

        if (content.includes('SecurityAuditHelpers')) {
          details.push('✓ Security audit helpers implemented');
        } else {
          issues.push('✗ Security audit helpers not found');
        }
      } else {
        issues.push('✗ Security audit library not found');
      }

      // Check audit API
      const auditAPIPath = path.join(this.projectRoot, 'src/app/api/security/audit/route.ts');
      if (fs.existsSync(auditAPIPath)) {
        details.push('✓ Security audit API endpoint implemented');
      } else {
        issues.push('✗ Security audit API endpoint not found');
      }

      this.results.push({
        feature,
        implemented: issues.length === 0,
        details,
        issues
      });
    } catch (error) {
      this.results.push({
        feature,
        implemented: false,
        details,
        issues: [`Error verifying security audit: ${error}`]
      });
    }
  }

  private async verifySecurityMiddleware(): Promise<void> {
    const feature = 'Security Middleware Integration';
    const details: string[] = [];
    const issues: string[] = [];

    try {
      // Check security middleware
      const middlewareLibPath = path.join(this.projectRoot, 'src/lib/security-middleware.ts');
      if (fs.existsSync(middlewareLibPath)) {
        const content = fs.readFileSync(middlewareLibPath, 'utf8');
        
        if (content.includes('SecurityMiddleware')) {
          details.push('✓ Security middleware class implemented');
        } else {
          issues.push('✗ Security middleware class not found');
        }

        if (content.includes('enableCSRF')) {
          details.push('✓ CSRF protection configurable');
        } else {
          issues.push('✗ CSRF protection not configurable');
        }

        if (content.includes('enableSuspiciousActivityDetection')) {
          details.push('✓ Suspicious activity detection implemented');
        } else {
          issues.push('✗ Suspicious activity detection not found');
        }
      } else {
        issues.push('✗ Security middleware library not found');
      }

      // Check main middleware
      const mainMiddlewarePath = path.join(this.projectRoot, 'middleware.ts');
      if (fs.existsSync(mainMiddlewarePath)) {
        const content = fs.readFileSync(mainMiddlewarePath, 'utf8');
        
        if (content.includes('SecurityMiddleware')) {
          details.push('✓ Security middleware integrated in main middleware');
        } else {
          issues.push('✗ Security middleware not integrated in main middleware');
        }
      }

      this.results.push({
        feature,
        implemented: issues.length === 0,
        details,
        issues
      });
    } catch (error) {
      this.results.push({
        feature,
        implemented: false,
        details,
        issues: [`Error verifying security middleware: ${error}`]
      });
    }
  }

  private async verifySecurityAPIs(): Promise<void> {
    const feature = 'Security Management APIs';
    const details: string[] = [];
    const issues: string[] = [];

    try {
      const securityAPIs = [
        'src/app/api/security/metrics/route.ts',
        'src/app/api/security/audit/route.ts',
        'src/app/api/security/csrf-token/route.ts',
        'src/app/api/security/scan/route.ts',
        'src/app/api/security/config/route.ts',
        'src/app/api/security/incidents/route.ts'
      ];

      for (const apiPath of securityAPIs) {
        const fullPath = path.join(this.projectRoot, apiPath);
        if (fs.existsSync(fullPath)) {
          const apiName = path.basename(path.dirname(apiPath));
          details.push(`✓ ${apiName} API endpoint implemented`);
        } else {
          const apiName = path.basename(path.dirname(apiPath));
          issues.push(`✗ ${apiName} API endpoint not found`);
        }
      }

      this.results.push({
        feature,
        implemented: issues.length === 0,
        details,
        issues
      });
    } catch (error) {
      this.results.push({
        feature,
        implemented: false,
        details,
        issues: [`Error verifying security APIs: ${error}`]
      });
    }
  }

  private async verifySecurityTests(): Promise<void> {
    const feature = 'Security Test Coverage';
    const details: string[] = [];
    const issues: string[] = [];

    try {
      const testFiles = [
        'src/test/security/security.test.ts',
        'src/test/security/input-validation.test.ts',
        'src/test/security/rate-limit.test.ts',
        'src/test/security/security-audit.test.ts',
        'src/test/security/security-integration.test.ts',
        'src/test/security/security-monitoring.test.ts'
      ];

      for (const testPath of testFiles) {
        const fullPath = path.join(this.projectRoot, testPath);
        if (fs.existsSync(fullPath)) {
          const testName = path.basename(testPath, '.test.ts');
          details.push(`✓ ${testName} tests implemented`);
        } else {
          const testName = path.basename(testPath, '.test.ts');
          issues.push(`✗ ${testName} tests not found`);
        }
      }

      this.results.push({
        feature,
        implemented: issues.length === 0,
        details,
        issues
      });
    } catch (error) {
      this.results.push({
        feature,
        implemented: false,
        details,
        issues: [`Error verifying security tests: ${error}`]
      });
    }
  }

  private async verifyEnvironmentSecurity(): Promise<void> {
    const feature = 'Environment Security Configuration';
    const details: string[] = [];
    const issues: string[] = [];

    try {
      // Check for .env.example
      const envExamplePath = path.join(this.projectRoot, '.env.example');
      if (fs.existsSync(envExamplePath)) {
        details.push('✓ Environment example file exists');
        
        const content = fs.readFileSync(envExamplePath, 'utf8');
        const requiredVars = [
          'NEXTAUTH_SECRET',
          'ENCRYPTION_KEY',
          'MONGODB_URI'
        ];

        for (const varName of requiredVars) {
          if (content.includes(varName)) {
            details.push(`✓ ${varName} documented in .env.example`);
          } else {
            issues.push(`✗ ${varName} not documented in .env.example`);
          }
        }
      } else {
        issues.push('✗ .env.example file not found');
      }

      // Check security documentation
      const securityDocsPath = path.join(this.projectRoot, 'src/docs/security-implementation.md');
      if (fs.existsSync(securityDocsPath)) {
        details.push('✓ Security implementation documentation exists');
      } else {
        issues.push('✗ Security implementation documentation not found');
      }

      this.results.push({
        feature,
        implemented: issues.length === 0,
        details,
        issues
      });
    } catch (error) {
      this.results.push({
        feature,
        implemented: false,
        details,
        issues: [`Error verifying environment security: ${error}`]
      });
    }
  }

  private generateReport(): void {
    console.log('\n📊 Security Implementation Verification Report\n');
    console.log('='.repeat(60));

    let totalFeatures = this.results.length;
    let implementedFeatures = this.results.filter(r => r.implemented).length;
    let totalIssues = this.results.reduce((sum, r) => sum + r.issues.length, 0);

    // Summary
    console.log(`\n📈 Summary:`);
    console.log(`   Features Implemented: ${implementedFeatures}/${totalFeatures}`);
    console.log(`   Implementation Rate: ${Math.round((implementedFeatures / totalFeatures) * 100)}%`);
    console.log(`   Total Issues Found: ${totalIssues}`);

    // Detailed results
    console.log(`\n📋 Detailed Results:\n`);

    for (const result of this.results) {
      const status = result.implemented ? '✅' : '❌';
      console.log(`${status} ${result.feature}`);
      
      if (result.details.length > 0) {
        console.log('   Implementation Details:');
        for (const detail of result.details) {
          console.log(`     ${detail}`);
        }
      }

      if (result.issues.length > 0) {
        console.log('   Issues Found:');
        for (const issue of result.issues) {
          console.log(`     ${issue}`);
        }
      }
      
      console.log('');
    }

    // Recommendations
    if (totalIssues > 0) {
      console.log('🔧 Recommendations:');
      console.log('   1. Address all identified issues before deployment');
      console.log('   2. Run security tests to verify implementations');
      console.log('   3. Configure required environment variables');
      console.log('   4. Review security documentation');
      console.log('   5. Perform penetration testing');
    } else {
      console.log('🎉 All security features are properly implemented!');
      console.log('   Ready for security testing and deployment.');
    }

    console.log('\n' + '='.repeat(60));
    console.log('Security verification completed.\n');

    // Exit with appropriate code
    process.exit(totalIssues > 0 ? 1 : 0);
  }
}

// Run verification
const verifier = new SecurityVerifier();
verifier.verify().catch(error => {
  console.error('❌ Security verification failed:', error);
  process.exit(1);
});