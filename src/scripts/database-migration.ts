/**
 * 數據庫遷移腳本
 */

import { connectDB } from '../lib/db';
import { User } from '../models/User';
import { App } from '../models/App';
import { Auction } from '../models/Auction';
import { Review } from '../models/Review';
import { Investment } from '../models/Investment';
import { WishlistItem } from '../models/WishlistItem';

interface MigrationResult {
  success: boolean;
  message: string;
  timestamp: Date;
}

export class DatabaseMigration {
  private migrations: Array<{
    version: string;
    description: string;
    up: () => Promise<void>;
    down: () => Promise<void>;
  }> = [];

  constructor() {
    this.registerMigrations();
  }

  private registerMigrations() {
    // 遷移 1.0.0: 初始化索引
    this.migrations.push({
      version: '1.0.0',
      description: '建立基礎索引',
      up: async () => {
        await this.createIndexes();
      },
      down: async () => {
        await this.dropIndexes();
      }
    });

    // 遷移 1.1.0: 添加用戶統計欄位
    this.migrations.push({
      version: '1.1.0',
      description: '添加用戶統計欄位',
      up: async () => {
        await User.updateMany(
          { 'stats': { $exists: false } },
          {
            $set: {
              'stats.appsCreated': 0,
              'stats.totalDownloads': 0,
              'stats.totalEarnings': 0,
              'stats.rating': 0,
              'stats.reviewCount': 0
            }
          }
        );
      },
      down: async () => {
        await User.updateMany(
          {},
          { $unset: { 'stats': 1 } }
        );
      }
    });

    // 遷移 1.2.0: 添加應用程式標籤索引
    this.migrations.push({
      version: '1.2.0',
      description: '添加應用程式標籤索引',
      up: async () => {
        await App.collection.createIndex({ tags: 1 });
        await App.collection.createIndex({ 'techStack.frontend': 1 });
        await App.collection.createIndex({ 'techStack.backend': 1 });
      },
      down: async () => {
        await App.collection.dropIndex({ tags: 1 });
        await App.collection.dropIndex({ 'techStack.frontend': 1 });
        await App.collection.dropIndex({ 'techStack.backend': 1 });
      }
    });
  }

  private async createIndexes(): Promise<void> {
    console.log('Creating database indexes...');

    // Users 集合索引
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ username: 1 }, { unique: true });
    await User.collection.createIndex({ role: 1 });
    await User.collection.createIndex({ 'stats.rating': -1 });
    await User.collection.createIndex({ createdAt: -1 });

    // Apps 集合索引
    await App.collection.createIndex({ creator: 1 });
    await App.collection.createIndex({ category: 1 });
    await App.collection.createIndex({ status: 1 });
    await App.collection.createIndex({ 'stats.rating': -1 });
    await App.collection.createIndex({ 'stats.downloads': -1 });
    await App.collection.createIndex({ createdAt: -1 });
    await App.collection.createIndex({ 
      title: 'text', 
      description: 'text',
      longDescription: 'text'
    });

    // Auctions 集合索引
    await Auction.collection.createIndex({ app: 1 });
    await Auction.collection.createIndex({ creator: 1 });
    await Auction.collection.createIndex({ status: 1 });
    await Auction.collection.createIndex({ endTime: 1 });
    await Auction.collection.createIndex({ currentBid: -1 });
    await Auction.collection.createIndex({ 'bids.bidder': 1 });

    // Reviews 集合索引
    await Review.collection.createIndex({ app: 1 });
    await Review.collection.createIndex({ user: 1 });
    await Review.collection.createIndex({ rating: -1 });
    await Review.collection.createIndex({ createdAt: -1 });
    await Review.collection.createIndex({ status: 1 });

    // Investments 集合索引
    await Investment.collection.createIndex({ app: 1 });
    await Investment.collection.createIndex({ investor: 1 });
    await Investment.collection.createIndex({ type: 1 });
    await Investment.collection.createIndex({ status: 1 });
    await Investment.collection.createIndex({ createdAt: -1 });

    // WishlistItems 集合索引
    await WishlistItem.collection.createIndex({ requester: 1 });
    await WishlistItem.collection.createIndex({ category: 1 });
    await WishlistItem.collection.createIndex({ status: 1 });
    await WishlistItem.collection.createIndex({ 'proposals.creator': 1 });
    await WishlistItem.collection.createIndex({ votes: 1 });

    console.log('✅ Database indexes created successfully');
  }

  private async dropIndexes(): Promise<void> {
    console.log('Dropping database indexes...');
    
    const collections = [User, App, Auction, Review, Investment, WishlistItem];
    
    for (const collection of collections) {
      try {
        await collection.collection.dropIndexes();
      } catch (error) {
        console.warn(`Warning: Could not drop indexes for ${collection.collection.name}:`, error);
      }
    }

    console.log('✅ Database indexes dropped successfully');
  }

  async runMigrations(targetVersion?: string): Promise<MigrationResult[]> {
    console.log('🚀 Starting database migrations...');
    
    await connectDB();
    
    const results: MigrationResult[] = [];
    
    for (const migration of this.migrations) {
      if (targetVersion && migration.version > targetVersion) {
        break;
      }
      
      try {
        console.log(`Running migration ${migration.version}: ${migration.description}`);
        await migration.up();
        
        results.push({
          success: true,
          message: `Migration ${migration.version} completed successfully`,
          timestamp: new Date()
        });
        
        console.log(`✅ Migration ${migration.version} completed`);
      } catch (error) {
        const errorMessage = `Migration ${migration.version} failed: ${error}`;
        console.error(`❌ ${errorMessage}`);
        
        results.push({
          success: false,
          message: errorMessage,
          timestamp: new Date()
        });
        
        throw error;
      }
    }
    
    console.log('✅ All migrations completed successfully');
    return results;
  }

  async rollbackMigration(version: string): Promise<MigrationResult> {
    console.log(`🔄 Rolling back migration ${version}...`);
    
    await connectDB();
    
    const migration = this.migrations.find(m => m.version === version);
    if (!migration) {
      throw new Error(`Migration ${version} not found`);
    }
    
    try {
      await migration.down();
      
      console.log(`✅ Migration ${version} rolled back successfully`);
      return {
        success: true,
        message: `Migration ${version} rolled back successfully`,
        timestamp: new Date()
      };
    } catch (error) {
      const errorMessage = `Migration ${version} rollback failed: ${error}`;
      console.error(`❌ ${errorMessage}`);
      
      return {
        success: false,
        message: errorMessage,
        timestamp: new Date()
      };
    }
  }
}

// CLI 執行
if (require.main === module) {
  const migration = new DatabaseMigration();
  
  const command = process.argv[2];
  const version = process.argv[3];
  
  switch (command) {
    case 'up':
      migration.runMigrations(version)
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
      break;
      
    case 'down':
      if (!version) {
        console.error('Version required for rollback');
        process.exit(1);
      }
      migration.rollbackMigration(version)
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
      break;
      
    default:
      console.log('Usage: npm run migrate [up|down] [version]');
      process.exit(1);
  }
}