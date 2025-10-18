import mongoose, { Schema, Document } from 'mongoose';

// 應用程式使用統計
export interface IAppUsageStats extends Document {
  appId: mongoose.Types.ObjectId;
  date: Date;
  views: number;
  downloads: number;
  uniqueVisitors: number;
  averageSessionTime: number;
  bounceRate: number;
  conversionRate: number;
  createdAt: Date;
  updatedAt: Date;
}

const AppUsageStatsSchema = new Schema<IAppUsageStats>({
  appId: { type: Schema.Types.ObjectId, ref: 'App', required: true },
  date: { type: Date, required: true },
  views: { type: Number, default: 0 },
  downloads: { type: Number, default: 0 },
  uniqueVisitors: { type: Number, default: 0 },
  averageSessionTime: { type: Number, default: 0 }, // in seconds
  bounceRate: { type: Number, default: 0 }, // percentage
  conversionRate: { type: Number, default: 0 }, // percentage
}, {
  timestamps: true,
  collection: 'app_usage_stats'
});

// 創作者活躍度統計
export interface ICreatorActivityStats extends Document {
  creatorId: mongoose.Types.ObjectId;
  date: Date;
  appsPublished: number;
  auctionsCreated: number;
  totalViews: number;
  totalDownloads: number;
  totalEarnings: number;
  communityInteractions: number;
  responseTime: number; // average response time in hours
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

const CreatorActivityStatsSchema = new Schema<ICreatorActivityStats>({
  creatorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  appsPublished: { type: Number, default: 0 },
  auctionsCreated: { type: Number, default: 0 },
  totalViews: { type: Number, default: 0 },
  totalDownloads: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  communityInteractions: { type: Number, default: 0 },
  responseTime: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
}, {
  timestamps: true,
  collection: 'creator_activity_stats'
});

// 社區參與度統計
export interface ICommunityEngagementStats extends Document {
  date: Date;
  totalUsers: number;
  activeUsers: number;
  newRegistrations: number;
  totalApps: number;
  newApps: number;
  totalAuctions: number;
  activeAuctions: number;
  totalBids: number;
  totalInvestments: number;
  totalWishlistItems: number;
  averageRating: number;
  totalReviews: number;
  createdAt: Date;
  updatedAt: Date;
}

const CommunityEngagementStatsSchema = new Schema<ICommunityEngagementStats>({
  date: { type: Date, required: true, unique: true },
  totalUsers: { type: Number, default: 0 },
  activeUsers: { type: Number, default: 0 },
  newRegistrations: { type: Number, default: 0 },
  totalApps: { type: Number, default: 0 },
  newApps: { type: Number, default: 0 },
  totalAuctions: { type: Number, default: 0 },
  activeAuctions: { type: Number, default: 0 },
  totalBids: { type: Number, default: 0 },
  totalInvestments: { type: Number, default: 0 },
  totalWishlistItems: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
}, {
  timestamps: true,
  collection: 'community_engagement_stats'
});

// 用戶行為追蹤
export interface IUserBehaviorTrack extends Document {
  userId?: mongoose.Types.ObjectId;
  sessionId: string;
  action: string;
  page: string;
  appId?: mongoose.Types.ObjectId;
  auctionId?: mongoose.Types.ObjectId;
  metadata?: Record<string, any>;
  timestamp: Date;
  userAgent?: string;
  ipAddress?: string;
}

const UserBehaviorTrackSchema = new Schema<IUserBehaviorTrack>({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  sessionId: { type: String, required: true },
  action: { type: String, required: true },
  page: { type: String, required: true },
  appId: { type: Schema.Types.ObjectId, ref: 'App' },
  auctionId: { type: Schema.Types.ObjectId, ref: 'Auction' },
  metadata: { type: Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now },
  userAgent: { type: String },
  ipAddress: { type: String },
}, {
  collection: 'user_behavior_tracks'
});

// 自動化報告
export interface IAnalyticsReport extends Document {
  title: string;
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  dateRange: {
    start: Date;
    end: Date;
  };
  data: {
    summary: Record<string, any>;
    charts: Array<{
      type: string;
      title: string;
      data: any[];
    }>;
    insights: string[];
  };
  generatedAt: Date;
  generatedBy?: mongoose.Types.ObjectId;
  status: 'generating' | 'completed' | 'failed';
}

const AnalyticsReportSchema = new Schema<IAnalyticsReport>({
  title: { type: String, required: true },
  type: { type: String, enum: ['daily', 'weekly', 'monthly', 'custom'], required: true },
  dateRange: {
    start: { type: Date, required: true },
    end: { type: Date, required: true }
  },
  data: {
    summary: { type: Schema.Types.Mixed },
    charts: [{
      type: String,
      title: String,
      data: [Schema.Types.Mixed]
    }],
    insights: [String]
  },
  generatedAt: { type: Date, default: Date.now },
  generatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['generating', 'completed', 'failed'], default: 'generating' }
}, {
  timestamps: true,
  collection: 'analytics_reports'
});

// 索引設置
AppUsageStatsSchema.index({ appId: 1, date: 1 }, { unique: true });
AppUsageStatsSchema.index({ date: -1 });

CreatorActivityStatsSchema.index({ creatorId: 1, date: 1 }, { unique: true });
CreatorActivityStatsSchema.index({ date: -1 });

CommunityEngagementStatsSchema.index({ date: -1 });

UserBehaviorTrackSchema.index({ userId: 1, timestamp: -1 });
UserBehaviorTrackSchema.index({ sessionId: 1, timestamp: -1 });
UserBehaviorTrackSchema.index({ action: 1, timestamp: -1 });
UserBehaviorTrackSchema.index({ timestamp: -1 });

AnalyticsReportSchema.index({ type: 1, 'dateRange.start': -1 });
AnalyticsReportSchema.index({ generatedAt: -1 });

export const AppUsageStats = mongoose.models.AppUsageStats || mongoose.model<IAppUsageStats>('AppUsageStats', AppUsageStatsSchema);
export const CreatorActivityStats = mongoose.models.CreatorActivityStats || mongoose.model<ICreatorActivityStats>('CreatorActivityStats', CreatorActivityStatsSchema);
export const CommunityEngagementStats = mongoose.models.CommunityEngagementStats || mongoose.model<ICommunityEngagementStats>('CommunityEngagementStats', CommunityEngagementStatsSchema);
export const UserBehaviorTrack = mongoose.models.UserBehaviorTrack || mongoose.model<IUserBehaviorTrack>('UserBehaviorTrack', UserBehaviorTrackSchema);
export const AnalyticsReport = mongoose.models.AnalyticsReport || mongoose.model<IAnalyticsReport>('AnalyticsReport', AnalyticsReportSchema);