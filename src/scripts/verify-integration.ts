/**
 * 系統整合驗證腳本
 * 驗證所有功能模組是否正確整合和配置
 */

import { systemIntegration } from '../lib/integration';
import { monitoring, logger } from '../lib/monitoring';
import { config } from '../lib/config';
import { connectDB } from '../lib/db';

interface VerificationResult {
  component: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: any;
}

class IntegrationVerifier {
  private results: VerificationResult[] = [];

  async runVerification(): Promise<{
    success: boolean;
    results: VerificationResult[];
    summary: {
      total: number;
      passed: number;
      failed: number;
      warnings: number;
    };
  }> {
    console.log('🔍 Starting system integration verification...');
    
    try {
      // 1. 驗證配置
      await this.verifyConfiguration();
      
      // 2. 驗證數據庫連接
      await this.verifyDatabase();
      
      // 3. 驗證系統整合
      await this.verifySystemIntegration();
      
      // 4. 驗證監控系統
      await this.verifyMonitoring();
      
      // 5. 驗證安全配置
      await this.verifySecurity();
      
      // 6. 驗證環境變數
      await this.verifyEnvironmentVariables();
      
      // 7. 驗證部署準備
      await this.verifyDeploymentReadiness();
      
      const summary = this.generateSummary();
      const success = summary.failed === 0;
      
      console.log('\n📊 Verification Summary:');
      console.log(`✅ Passed: ${summary.passed}`);
      console.log(`⚠️  Warnings: ${summary.warnings}`);
      console.log(`❌ Failed: ${summary.failed}`);
      console.log(`📈 Total: ${summary.total}`);
      
      if (success) {
        console.log('\n🎉 All verifications passed! System is ready for deployment.');
      } else {
        console.log('\n⚠️  Some verifications failed. Please review and fix issues before deployment.');
      }
      
      return {
        success,
        results: this.results,
        summary
      };
      
    } catch (error) {
      console.error('❌ Verification failed:', error);
      throw error;
    }
  }

  private async verifyConfiguration(): Promise<void> {
    try {
      const appConfig = config.getConfig();
      
      // 檢查基本配置
      if (!appConfig.app.name) {
        this.addResult('Configuration', 'fail', 'App name is not configured');
        return;
      }
      
      if (!appConfig.app.url) {
        this.addResult('Configuration', 'fail', 'App URL is not configured');
        return;
      }
      
      // 檢查環境
      if (config.isProduction() && appConfig.app.url.includes('localhost')) {
        this.addResult('Configuration', 'warning', 'Production environment using localhost URL');
      }
      
      this.addResult('Configuration', 'pass', 'Configuration loaded successfully', {
        environment: appConfig.app.environment,
        version: appConfig.app.version
      });
      
    } catch (error) {
      this.addResult('Configuration', 'fail', `Configuration error: ${error}`);
    }
  }

  private async verifyDatabase(): Promise<void> {
    try {
      if (!process.env.MONGODB_URI) {
        this.addResult('Database', 'warning', 'MONGODB_URI not configured - skipping database connection test');
        return;
      }
      
      await connectDB();
      this.addResult('Database', 'pass', 'Database connection successful');
    } catch (error) {
      this.addResult('Database', 'fail', `Database connection failed: ${error}`);
    }
  }

  private async verifySystemIntegration(): Promise<void> {
    try {
      const systemStatus = await systemIntegration.initializeSystem();
      
      if (systemStatus.overall) {
        this.addResult('System Integration', 'pass', 'All system modules initialized successfully', systemStatus);
      } else {
        const failedModules = Object.entries(systemStatus)
          .filter(([key, value]) => key !== 'overall' && !value)
          .map(([key]) => key);
        
        this.addResult('System Integration', 'fail', `Failed modules: ${failedModules.join(', ')}`, systemStatus);
      }
    } catch (error) {
      this.addResult('System Integration', 'fail', `System integration failed: ${error}`);
    }
  }

  private async verifyMonitoring(): Promise<void> {
    try {
      // 測試日誌記錄
      logger.info('Test log entry for verification');
      
      // 測試指標記錄
      monitoring.recordMetric('test.verification', 1, 'count');
      
      // 測試健康檢查
      const health = monitoring.getHealthStatus();
      
      if (health.status === 'healthy') {
        this.addResult('Monitoring', 'pass', 'Monitoring system is healthy', health);
      } else {
        this.addResult('Monitoring', 'warning', `Monitoring status: ${health.status}`, health);
      }
    } catch (error) {
      this.addResult('Monitoring', 'fail', `Monitoring verification failed: ${error}`);
    }
  }

  private async verifySecurity(): Promise<void> {
    try {
      const securityChecks = {
        encryptionKey: !!process.env.ENCRYPTION_KEY,
        nextAuthSecret: !!process.env.NEXTAUTH_SECRET,
        httpsUrl: config.getConfig().app.url.startsWith('https://'),
        rateLimiting: config.getConfig().security.rateLimiting.maxRequests > 0
      };
      
      const failedChecks = Object.entries(securityChecks)
        .filter(([, passed]) => !passed)
        .map(([check]) => check);
      
      if (failedChecks.length === 0) {
        this.addResult('Security', 'pass', 'All security checks passed', securityChecks);
      } else {
        this.addResult('Security', 'fail', `Failed security checks: ${failedChecks.join(', ')}`, securityChecks);
      }
    } catch (error) {
      this.addResult('Security', 'fail', `Security verification failed: ${error}`);
    }
  }

  private async verifyEnvironmentVariables(): Promise<void> {
    const requiredVars = [
      'MONGODB_URI',
      'NEXTAUTH_SECRET',
      'NEXTAUTH_URL'
    ];
    
    const productionVars = [
      'STRIPE_SECRET_KEY',
      'GOOGLE_CLIENT_ID',
      'GOOGLE_CLIENT_SECRET'
    ];
    
    const missingRequired = requiredVars.filter(varName => !process.env[varName]);
    const missingProduction = config.isProduction() 
      ? productionVars.filter(varName => !process.env[varName])
      : [];
    
    if (missingRequired.length > 0) {
      this.addResult('Environment Variables', 'fail', `Missing required variables: ${missingRequired.join(', ')}`);
    } else if (missingProduction.length > 0) {
      this.addResult('Environment Variables', 'warning', `Missing production variables: ${missingProduction.join(', ')}`);
    } else {
      this.addResult('Environment Variables', 'pass', 'All required environment variables are set');
    }
  }

  private async verifyDeploymentReadiness(): Promise<void> {
    try {
      const checks = {
        buildExists: await this.checkBuildExists(),
        packageJsonValid: await this.checkPackageJson(),
        dockerfileExists: await this.checkDockerfile(),
        envExampleExists: await this.checkEnvExample()
      };
      
      const failedChecks = Object.entries(checks)
        .filter(([, passed]) => !passed)
        .map(([check]) => check);
      
      if (failedChecks.length === 0) {
        this.addResult('Deployment Readiness', 'pass', 'All deployment checks passed', checks);
      } else {
        this.addResult('Deployment Readiness', 'warning', `Deployment issues: ${failedChecks.join(', ')}`, checks);
      }
    } catch (error) {
      this.addResult('Deployment Readiness', 'fail', `Deployment readiness check failed: ${error}`);
    }
  }

  private async checkBuildExists(): Promise<boolean> {
    try {
      const fs = await import('fs');
      return fs.existsSync('.next') || fs.existsSync('dist');
    } catch {
      return false;
    }
  }

  private async checkPackageJson(): Promise<boolean> {
    try {
      const fs = await import('fs');
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      return !!(packageJson.scripts && packageJson.scripts.build && packageJson.scripts.start);
    } catch {
      return false;
    }
  }

  private async checkDockerfile(): Promise<boolean> {
    try {
      const fs = await import('fs');
      return fs.existsSync('Dockerfile');
    } catch {
      return false;
    }
  }

  private async checkEnvExample(): Promise<boolean> {
    try {
      const fs = await import('fs');
      return fs.existsSync('.env.example') || fs.existsSync('.env.production.example');
    } catch {
      return false;
    }
  }

  private addResult(component: string, status: 'pass' | 'fail' | 'warning', message: string, details?: any): void {
    this.results.push({
      component,
      status,
      message,
      details
    });
    
    const emoji = status === 'pass' ? '✅' : status === 'warning' ? '⚠️' : '❌';
    console.log(`${emoji} ${component}: ${message}`);
  }

  private generateSummary() {
    const total = this.results.length;
    const passed = this.results.filter(r => r.status === 'pass').length;
    const failed = this.results.filter(r => r.status === 'fail').length;
    const warnings = this.results.filter(r => r.status === 'warning').length;
    
    return { total, passed, failed, warnings };
  }
}

// CLI 執行
if (require.main === module) {
  const verifier = new IntegrationVerifier();
  
  verifier.runVerification()
    .then((result) => {
      process.exit(result.success ? 0 : 1);
    })
    .catch((error) => {
      console.error('❌ Verification failed:', error);
      process.exit(1);
    });
}

export { IntegrationVerifier };