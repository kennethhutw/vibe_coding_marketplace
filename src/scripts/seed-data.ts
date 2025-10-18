/**
 * 數據庫種子數據腳本
 */

import { connectDB } from '../lib/db';
import { User } from '../models/User';
import { App } from '../models/App';
import { Auction } from '../models/Auction';
import { Review } from '../models/Review';
import { Investment } from '../models/Investment';
import { WishlistItem } from '../models/WishlistItem';
import bcrypt from 'bcryptjs';

export class SeedData {
  private users: any[] = [];
  private apps: any[] = [];

  async seedDatabase(): Promise<void> {
    console.log('🌱 Starting database seeding...');
    
    await connectDB();
    
    // 清除現有數據（僅在開發環境）
    if (process.env.NODE_ENV === 'development') {
      await this.clearDatabase();
    }
    
    // 創建種子數據
    await this.createUsers();
    await this.createApps();
    await this.createAuctions();
    await this.createReviews();
    await this.createInvestments();
    await this.createWishlistItems();
    
    console.log('✅ Database seeding completed successfully');
  }

  private async clearDatabase(): Promise<void> {
    console.log('🧹 Clearing existing data...');
    
    await Promise.all([
      User.deleteMany({}),
      App.deleteMany({}),
      Auction.deleteMany({}),
      Review.deleteMany({}),
      Investment.deleteMany({}),
      WishlistItem.deleteMany({})
    ]);
    
    console.log('✅ Database cleared');
  }

  private async createUsers(): Promise<void> {
    console.log('👥 Creating users...');
    
    const hashedPassword = await bcrypt.hash('password123', 12);
    
    const usersData = [
      {
        email: 'admin@vibeplatform.com',
        username: 'admin',
        displayName: 'Platform Admin',
        role: 'admin',
        password: hashedPassword,
        profile: {
          bio: 'Platform administrator',
          website: 'https://vibeplatform.com'
        },
        stats: {
          appsCreated: 0,
          totalDownloads: 0,
          totalEarnings: 0,
          rating: 5.0,
          reviewCount: 0
        }
      },
      {
        email: 'john.doe@example.com',
        username: 'johndoe',
        displayName: 'John Doe',
        role: 'creator',
        password: hashedPassword,
        profile: {
          bio: 'Full-stack developer passionate about creating amazing web applications',
          website: 'https://johndoe.dev',
          socialLinks: {
            github: 'https://github.com/johndoe',
            twitter: 'https://twitter.com/johndoe'
          },
          skills: ['React', 'Node.js', 'TypeScript', 'MongoDB'],
          location: 'San Francisco, CA'
        },
        stats: {
          appsCreated: 5,
          totalDownloads: 15000,
          totalEarnings: 2500,
          rating: 4.8,
          reviewCount: 25
        }
      },
      {
        email: 'jane.smith@example.com',
        username: 'janesmith',
        displayName: 'Jane Smith',
        role: 'creator',
        password: hashedPassword,
        profile: {
          bio: 'UI/UX designer and frontend developer',
          website: 'https://janesmith.design',
          socialLinks: {
            github: 'https://github.com/janesmith',
            linkedin: 'https://linkedin.com/in/janesmith'
          },
          skills: ['React', 'Vue.js', 'Figma', 'Tailwind CSS'],
          location: 'New York, NY'
        },
        stats: {
          appsCreated: 3,
          totalDownloads: 8500,
          totalEarnings: 1800,
          rating: 4.9,
          reviewCount: 18
        }
      },
      {
        email: 'user1@example.com',
        username: 'user1',
        displayName: 'Regular User',
        role: 'user',
        password: hashedPassword,
        profile: {
          bio: 'Tech enthusiast and app collector'
        },
        stats: {
          appsCreated: 0,
          totalDownloads: 0,
          totalEarnings: 0,
          rating: 0,
          reviewCount: 0
        }
      }
    ];
    
    this.users = await User.insertMany(usersData);
    console.log(`✅ Created ${this.users.length} users`);
  }

  private async createApps(): Promise<void> {
    console.log('📱 Creating apps...');
    
    const johnDoe = this.users.find(u => u.username === 'johndoe');
    const janeSmith = this.users.find(u => u.username === 'janesmith');
    
    const appsData = [
      {
        title: 'TaskMaster Pro',
        description: 'Advanced task management application with team collaboration features',
        longDescription: 'TaskMaster Pro is a comprehensive task management solution designed for teams and individuals who need powerful project organization tools. Features include real-time collaboration, advanced filtering, time tracking, and detailed analytics.',
        creator: johnDoe._id,
        category: 'Productivity',
        tags: ['task-management', 'collaboration', 'productivity', 'teams'],
        techStack: {
          frontend: ['React', 'TypeScript', 'Tailwind CSS'],
          backend: ['Node.js', 'Express', 'Socket.io'],
          database: ['MongoDB', 'Redis'],
          deployment: ['Docker', 'AWS']
        },
        media: {
          screenshots: [
            '/images/taskmaster-1.jpg',
            '/images/taskmaster-2.jpg',
            '/images/taskmaster-3.jpg'
          ],
          videos: ['https://youtube.com/watch?v=taskmaster-demo'],
          logo: '/images/taskmaster-logo.png',
          banner: '/images/taskmaster-banner.jpg'
        },
        pricing: {
          type: 'freemium',
          price: 29.99,
          currency: 'USD'
        },
        stats: {
          downloads: 5200,
          views: 12500,
          rating: 4.7,
          reviewCount: 89,
          favorites: 340
        },
        features: [
          'Real-time collaboration',
          'Advanced task filtering',
          'Time tracking',
          'Team analytics',
          'Custom workflows',
          'Mobile app support'
        ],
        requirements: {
          system: ['Modern web browser', 'Internet connection'],
          dependencies: ['Node.js 16+', 'MongoDB 4.4+']
        },
        status: 'published',
        isAuctionable: true
      },
      {
        title: 'DesignHub',
        description: 'Collaborative design platform for creative teams',
        longDescription: 'DesignHub brings designers together in a unified workspace where creativity meets collaboration. Share designs, get feedback, manage design systems, and streamline your creative workflow.',
        creator: janeSmith._id,
        category: 'Design',
        tags: ['design', 'collaboration', 'creative', 'ui-ux'],
        techStack: {
          frontend: ['Vue.js', 'TypeScript', 'SCSS'],
          backend: ['Python', 'Django', 'WebSocket'],
          database: ['PostgreSQL', 'Redis'],
          deployment: ['Kubernetes', 'GCP']
        },
        media: {
          screenshots: [
            '/images/designhub-1.jpg',
            '/images/designhub-2.jpg'
          ],
          logo: '/images/designhub-logo.png'
        },
        pricing: {
          type: 'paid',
          price: 49.99,
          currency: 'USD'
        },
        stats: {
          downloads: 2800,
          views: 7200,
          rating: 4.9,
          reviewCount: 45,
          favorites: 180
        },
        features: [
          'Real-time design collaboration',
          'Version control for designs',
          'Design system management',
          'Feedback and comments',
          'Export to multiple formats'
        ],
        requirements: {
          system: ['Chrome 90+', 'Firefox 88+', 'Safari 14+'],
          dependencies: ['WebGL support', 'High-speed internet']
        },
        status: 'published',
        isAuctionable: false
      },
      {
        title: 'CodeReview Assistant',
        description: 'AI-powered code review tool for development teams',
        longDescription: 'Enhance your code quality with AI-powered reviews, automated testing suggestions, and team collaboration features. Integrates seamlessly with popular version control systems.',
        creator: johnDoe._id,
        category: 'Development',
        tags: ['code-review', 'ai', 'development', 'quality'],
        techStack: {
          frontend: ['React', 'TypeScript', 'Material-UI'],
          backend: ['Node.js', 'GraphQL', 'AI/ML APIs'],
          database: ['MongoDB', 'Elasticsearch'],
          deployment: ['Docker', 'Kubernetes']
        },
        media: {
          screenshots: [
            '/images/codereview-1.jpg',
            '/images/codereview-2.jpg',
            '/images/codereview-3.jpg'
          ],
          logo: '/images/codereview-logo.png'
        },
        pricing: {
          type: 'paid',
          price: 79.99,
          currency: 'USD'
        },
        stats: {
          downloads: 1500,
          views: 4200,
          rating: 4.6,
          reviewCount: 28,
          favorites: 95
        },
        features: [
          'AI-powered code analysis',
          'Automated review suggestions',
          'Integration with Git platforms',
          'Team collaboration tools',
          'Custom rule configuration'
        ],
        requirements: {
          system: ['Git repository', 'Node.js environment'],
          dependencies: ['Git 2.0+', 'Node.js 14+']
        },
        status: 'published',
        isAuctionable: true
      }
    ];
    
    this.apps = await App.insertMany(appsData);
    console.log(`✅ Created ${this.apps.length} apps`);
  }

  private async createAuctions(): Promise<void> {
    console.log('🔨 Creating auctions...');
    
    const johnDoe = this.users.find(u => u.username === 'johndoe');
    const taskMasterApp = this.apps.find(a => a.title === 'TaskMaster Pro');
    const codeReviewApp = this.apps.find(a => a.title === 'CodeReview Assistant');
    
    const auctionsData = [
      {
        app: taskMasterApp._id,
        creator: johnDoe._id,
        title: 'TaskMaster Pro - Complete Source Code',
        description: 'Full source code for TaskMaster Pro including all features, documentation, and deployment scripts. Perfect for teams looking for a ready-to-deploy task management solution.',
        startingPrice: 500,
        reservePrice: 1000,
        currentBid: 750,
        bidCount: 5,
        startTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        endTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        status: 'active',
        bids: [
          {
            bidder: this.users.find(u => u.username === 'user1')._id,
            amount: 550,
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          },
          {
            bidder: this.users.find(u => u.username === 'janesmith')._id,
            amount: 750,
            timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000)
          }
        ]
      },
      {
        app: codeReviewApp._id,
        creator: johnDoe._id,
        title: 'CodeReview Assistant - Enterprise License',
        description: 'Enterprise license for CodeReview Assistant with full customization rights and priority support.',
        startingPrice: 1000,
        reservePrice: 2000,
        currentBid: 1200,
        bidCount: 3,
        startTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        status: 'active',
        bids: [
          {
            bidder: this.users.find(u => u.username === 'user1')._id,
            amount: 1200,
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000)
          }
        ]
      }
    ];
    
    await Auction.insertMany(auctionsData);
    console.log(`✅ Created ${auctionsData.length} auctions`);
  }

  private async createReviews(): Promise<void> {
    console.log('⭐ Creating reviews...');
    
    const user1 = this.users.find(u => u.username === 'user1');
    const janeSmith = this.users.find(u => u.username === 'janesmith');
    const taskMasterApp = this.apps.find(a => a.title === 'TaskMaster Pro');
    const designHubApp = this.apps.find(a => a.title === 'DesignHub');
    
    const reviewsData = [
      {
        app: taskMasterApp._id,
        user: user1._id,
        rating: 5,
        title: 'Excellent task management solution',
        content: 'TaskMaster Pro has completely transformed how our team manages projects. The real-time collaboration features are outstanding, and the interface is intuitive and clean.',
        pros: ['Great UI/UX', 'Real-time collaboration', 'Comprehensive features'],
        cons: ['Learning curve for advanced features'],
        helpful: 12,
        status: 'published'
      },
      {
        app: taskMasterApp._id,
        user: janeSmith._id,
        rating: 4,
        title: 'Solid productivity tool',
        content: 'Really good task management app with lots of useful features. The team collaboration works well, though I wish the mobile app had more functionality.',
        pros: ['Feature-rich', 'Good performance', 'Active development'],
        cons: ['Mobile app limitations', 'Price could be lower'],
        helpful: 8,
        status: 'published'
      },
      {
        app: designHubApp._id,
        user: user1._id,
        rating: 5,
        title: 'Perfect for design teams',
        content: 'DesignHub is exactly what our design team needed. The collaboration features are seamless, and the design system management is a game-changer.',
        pros: ['Excellent collaboration', 'Design system management', 'Clean interface'],
        cons: ['Could use more integrations'],
        helpful: 15,
        status: 'published'
      }
    ];
    
    await Review.insertMany(reviewsData);
    console.log(`✅ Created ${reviewsData.length} reviews`);
  }

  private async createInvestments(): Promise<void> {
    console.log('💰 Creating investments...');
    
    const user1 = this.users.find(u => u.username === 'user1');
    const janeSmith = this.users.find(u => u.username === 'janesmith');
    const taskMasterApp = this.apps.find(a => a.title === 'TaskMaster Pro');
    const designHubApp = this.apps.find(a => a.title === 'DesignHub');
    
    const investmentsData = [
      {
        app: taskMasterApp._id,
        investor: user1._id,
        type: 'sponsorship',
        amount: 50,
        currency: 'USD',
        message: 'Great work on this project! Keep it up!',
        isAnonymous: false,
        status: 'completed',
        paymentIntentId: 'pi_test_1234567890'
      },
      {
        app: designHubApp._id,
        investor: janeSmith._id,
        type: 'investment',
        amount: 200,
        currency: 'USD',
        message: 'Excited to support this innovative design platform',
        isAnonymous: false,
        status: 'completed',
        paymentIntentId: 'pi_test_0987654321'
      },
      {
        app: taskMasterApp._id,
        investor: janeSmith._id,
        type: 'sponsorship',
        amount: 25,
        currency: 'USD',
        isAnonymous: true,
        status: 'completed',
        paymentIntentId: 'pi_test_1122334455'
      }
    ];
    
    await Investment.insertMany(investmentsData);
    console.log(`✅ Created ${investmentsData.length} investments`);
  }

  private async createWishlistItems(): Promise<void> {
    console.log('🌟 Creating wishlist items...');
    
    const user1 = this.users.find(u => u.username === 'user1');
    const johnDoe = this.users.find(u => u.username === 'johndoe');
    const janeSmith = this.users.find(u => u.username === 'janesmith');
    
    const wishlistData = [
      {
        title: 'E-commerce Analytics Dashboard',
        description: 'Need a comprehensive analytics dashboard for e-commerce businesses with real-time data visualization, sales tracking, and customer behavior analysis.',
        requester: user1._id,
        category: 'Analytics',
        budget: {
          min: 1000,
          max: 3000,
          currency: 'USD'
        },
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        requirements: [
          'Real-time data visualization',
          'Sales and revenue tracking',
          'Customer behavior analysis',
          'Mobile responsive design',
          'Export functionality'
        ],
        proposals: [
          {
            creator: johnDoe._id,
            proposal: 'I can build a comprehensive analytics dashboard using React, D3.js for visualizations, and Node.js backend. I have experience with similar e-commerce projects.',
            estimatedTime: '4-6 weeks',
            price: 2500,
            status: 'pending',
            submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
          },
          {
            creator: janeSmith._id,
            proposal: 'I specialize in data visualization and can create a beautiful, intuitive dashboard with advanced analytics features.',
            estimatedTime: '5-7 weeks',
            price: 2800,
            status: 'pending',
            submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          }
        ],
        votes: [johnDoe._id, janeSmith._id],
        status: 'open'
      },
      {
        title: 'Social Media Management Tool',
        description: 'Looking for a tool to manage multiple social media accounts, schedule posts, and track engagement metrics.',
        requester: user1._id,
        category: 'Social Media',
        budget: {
          min: 800,
          max: 2000,
          currency: 'USD'
        },
        requirements: [
          'Multi-platform support',
          'Post scheduling',
          'Analytics and reporting',
          'Team collaboration',
          'Content calendar'
        ],
        proposals: [],
        votes: [janeSmith._id],
        status: 'open'
      }
    ];
    
    await WishlistItem.insertMany(wishlistData);
    console.log(`✅ Created ${wishlistData.length} wishlist items`);
  }
}

// CLI 執行
if (require.main === module) {
  const seeder = new SeedData();
  
  seeder.seedDatabase()
    .then(() => {
      console.log('🎉 Seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}