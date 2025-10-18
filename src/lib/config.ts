/**
 * 生產環境配置管理
 */

export interface AppConfig {
  app: {
    name: string;
    version: string;
    environment: 'development' | 'staging' | 'production';
    url: string;
    port: number;
  };
  database: {
    url: string;
    name: string;
    options: {
      maxPoolSize: number;
      minPoolSize: number;
      maxIdleTimeMS: number;
      serverSelectionTimeoutMS: number;
    };
  };
  auth: {
    secret: string;
    providers: {
      google: {
        clientId: string;
        clientSecret: string;
      };
      github: {
        clientId: string;
        clientSecret: string;
      };
    };
    session: {
      maxAge: number;
      updateAge: number;
    };
  };
  stripe: {
    publishableKey: string;
    secretKey: string;
    webhookSecret: string;
    currency: string;
  };
  email: {
    provider: 'smtp' | 'sendgrid' | 'ses';
    smtp?: {
      host: string;
      port: number;
      secure: boolean;
      auth: {
        user: string;
        pass: string;
      };
    };
    sendgrid?: {
      apiKey: string;
    };
    ses?: {
      region: string;
      accessKeyId: string;
      secretAccessKey: string;
    };
  };
  redis: {
    url: string;
    password?: string;
    db: number;
  };
  monitoring: {
    sentry?: {
      dsn: string;
      environment: string;
    };
    analytics?: {
      googleAnalyticsId: string;
    };
  };
  security: {
    rateLimiting: {
      windowMs: number;
      maxRequests: number;
    };
    cors: {
      origins: string[];
      credentials: boolean;
    };
    encryption: {
      algorithm: string;
      keyLength: number;
    };
  };
  storage: {
    provider: 'local' | 's3' | 'cloudinary';
    local?: {
      uploadDir: string;
      maxFileSize: number;
    };
    s3?: {
      bucket: string;
      region: string;
      accessKeyId: string;
      secretAccessKey: string;
    };
    cloudinary?: {
      cloudName: string;
      apiKey: string;
      apiSecret: string;
    };
  };
}

class ConfigManager {
  private static instance: ConfigManager;
  private config: AppConfig;

  private constructor() {
    this.config = this.loadConfig();
    this.validateConfig();
  }

  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadConfig(): AppConfig {
    const env = process.env.NODE_ENV || 'development';
    
    return {
      app: {
        name: process.env.APP_NAME || 'Vibe Coding Platform',
        version: process.env.APP_VERSION || '1.0.0',
        environment: env as 'development' | 'staging' | 'production',
        url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        port: parseInt(process.env.PORT || '3000', 10),
      },
      database: {
        url: process.env.MONGODB_URI || 'mongodb://localhost:27017/vibe-coding-platform',
        name: process.env.DB_NAME || 'vibe-coding-platform',
        options: {
          maxPoolSize: parseInt(process.env.DB_MAX_POOL_SIZE || '10', 10),
          minPoolSize: parseInt(process.env.DB_MIN_POOL_SIZE || '2', 10),
          maxIdleTimeMS: parseInt(process.env.DB_MAX_IDLE_TIME_MS || '30000', 10),
          serverSelectionTimeoutMS: parseInt(process.env.DB_SERVER_SELECTION_TIMEOUT_MS || '5000', 10),
        },
      },
      auth: {
        secret: process.env.NEXTAUTH_SECRET || 'your-secret-key',
        providers: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
          },
          github: {
            clientId: process.env.GITHUB_CLIENT_ID || '',
            clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
          },
        },
        session: {
          maxAge: parseInt(process.env.SESSION_MAX_AGE || '2592000', 10), // 30 days
          updateAge: parseInt(process.env.SESSION_UPDATE_AGE || '86400', 10), // 24 hours
        },
      },
      stripe: {
        publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
        secretKey: process.env.STRIPE_SECRET_KEY || '',
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
        currency: process.env.STRIPE_CURRENCY || 'usd',
      },
      email: {
        provider: (process.env.EMAIL_PROVIDER as 'smtp' | 'sendgrid' | 'ses') || 'smtp',
        smtp: {
          host: process.env.SMTP_HOST || 'localhost',
          port: parseInt(process.env.SMTP_PORT || '587', 10),
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER || '',
            pass: process.env.SMTP_PASS || '',
          },
        },
        sendgrid: {
          apiKey: process.env.SENDGRID_API_KEY || '',
        },
        ses: {
          region: process.env.AWS_SES_REGION || 'us-east-1',
          accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        },
      },
      redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        password: process.env.REDIS_PASSWORD,
        db: parseInt(process.env.REDIS_DB || '0', 10),
      },
      monitoring: {
        sentry: process.env.SENTRY_DSN ? {
          dsn: process.env.SENTRY_DSN,
          environment: env,
        } : undefined,
        analytics: process.env.GOOGLE_ANALYTICS_ID ? {
          googleAnalyticsId: process.env.GOOGLE_ANALYTICS_ID,
        } : undefined,
      },
      security: {
        rateLimiting: {
          windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
          maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
        },
        cors: {
          origins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
          credentials: process.env.CORS_CREDENTIALS === 'true',
        },
        encryption: {
          algorithm: process.env.ENCRYPTION_ALGORITHM || 'aes-256-gcm',
          keyLength: parseInt(process.env.ENCRYPTION_KEY_LENGTH || '32', 10),
        },
      },
      storage: {
        provider: (process.env.STORAGE_PROVIDER as 'local' | 's3' | 'cloudinary') || 'local',
        local: {
          uploadDir: process.env.UPLOAD_DIR || './uploads',
          maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB
        },
        s3: {
          bucket: process.env.S3_BUCKET || '',
          region: process.env.S3_REGION || 'us-east-1',
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
        cloudinary: {
          cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
          apiKey: process.env.CLOUDINARY_API_KEY || '',
          apiSecret: process.env.CLOUDINARY_API_SECRET || '',
        },
      },
    };
  }

  private validateConfig(): void {
    const requiredEnvVars = [
      'MONGODB_URI',
      'NEXTAUTH_SECRET',
      'NEXTAUTH_URL',
    ];

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }

    // 生產環境額外檢查
    if (this.config.app.environment === 'production') {
      const productionRequiredVars = [
        'STRIPE_SECRET_KEY',
        'GOOGLE_CLIENT_ID',
        'GOOGLE_CLIENT_SECRET',
      ];

      const missingProdVars = productionRequiredVars.filter(varName => !process.env[varName]);
      
      if (missingProdVars.length > 0) {
        console.warn(`Missing production environment variables: ${missingProdVars.join(', ')}`);
      }
    }
  }

  getConfig(): AppConfig {
    return this.config;
  }

  get<K extends keyof AppConfig>(key: K): AppConfig[K] {
    return this.config[key];
  }

  isDevelopment(): boolean {
    return this.config.app.environment === 'development';
  }

  isProduction(): boolean {
    return this.config.app.environment === 'production';
  }

  isStaging(): boolean {
    return this.config.app.environment === 'staging';
  }
}

export const config = ConfigManager.getInstance();
export default config;