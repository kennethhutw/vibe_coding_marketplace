import { NextRequest, NextResponse } from 'next/server';

// Mock data for homepage rankings
const mockHomepageRankings = {
  popularApps: {
    title: '最熱門應用程式',
    viewAllUrl: '/apps?sort=popular',
    items: [
      {
        rank: 1,
        _id: '1',
        title: 'TaskMaster Pro',
        description: '強大的任務管理應用程式，提升工作效率',
        creator: {
          username: 'devmaster',
          displayName: 'Dev Master',
          avatar: null
        },
        stats: {
          rating: 4.8,
          downloads: 15420,
          views: 45230,
          favorites: 892
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'freemium' as const,
          price: 29.99
        },
        popularityScore: 95.2
      },
      {
        rank: 2,
        _id: '2',
        title: 'CodeSnippet Manager',
        description: '管理和分享程式碼片段的最佳工具',
        creator: {
          username: 'codegenius',
          displayName: 'Code Genius',
          avatar: null
        },
        stats: {
          rating: 4.7,
          downloads: 12350,
          views: 38920,
          favorites: 743
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'paid' as const,
          price: 19.99
        },
        popularityScore: 89.7
      },
      {
        rank: 3,
        _id: '3',
        title: 'API Designer',
        description: '視覺化 API 設計和文檔生成工具',
        creator: {
          username: 'apiexpert',
          displayName: 'API Expert',
          avatar: null
        },
        stats: {
          rating: 4.6,
          downloads: 9870,
          views: 29450,
          favorites: 567
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'free' as const
        },
        popularityScore: 84.3
      },
      {
        rank: 4,
        _id: '4',
        title: 'Database Visualizer',
        description: '資料庫結構視覺化和查詢優化工具',
        creator: {
          username: 'dbmaster',
          displayName: 'DB Master',
          avatar: null
        },
        stats: {
          rating: 4.5,
          downloads: 8920,
          views: 25670,
          favorites: 445
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'paid' as const,
          price: 39.99
        },
        popularityScore: 78.9
      },
      {
        rank: 5,
        _id: '5',
        title: 'Git Flow Helper',
        description: '簡化 Git 工作流程的輔助工具',
        creator: {
          username: 'gitpro',
          displayName: 'Git Pro',
          avatar: null
        },
        stats: {
          rating: 4.4,
          downloads: 7650,
          views: 22340,
          favorites: 389
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'free' as const
        },
        popularityScore: 72.1
      }
    ]
  },
  newestApps: {
    title: '最新應用程式',
    viewAllUrl: '/apps?sort=newest',
    items: [
      {
        rank: 1,
        _id: '6',
        title: 'React Component Builder',
        description: '快速建立 React 組件的視覺化工具',
        creator: {
          username: 'reactdev',
          displayName: 'React Developer',
          avatar: null
        },
        stats: {
          rating: 4.9,
          downloads: 2340,
          views: 8920,
          favorites: 156
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'freemium' as const,
          price: 24.99
        },
        trendScore: 98.5
      },
      {
        rank: 2,
        _id: '7',
        title: 'CSS Grid Generator',
        description: '直觀的 CSS Grid 佈局生成器',
        creator: {
          username: 'cssmaster',
          displayName: 'CSS Master',
          avatar: null
        },
        stats: {
          rating: 4.7,
          downloads: 1890,
          views: 6750,
          favorites: 123
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'free' as const
        },
        trendScore: 92.3
      },
      {
        rank: 3,
        _id: '8',
        title: 'TypeScript Validator',
        description: 'TypeScript 類型驗證和轉換工具',
        creator: {
          username: 'tsexpert',
          displayName: 'TS Expert',
          avatar: null
        },
        stats: {
          rating: 4.6,
          downloads: 1560,
          views: 5430,
          favorites: 98
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'paid' as const,
          price: 15.99
        },
        trendScore: 87.8
      },
      {
        rank: 4,
        _id: '9',
        title: 'Docker Compose Helper',
        description: 'Docker Compose 配置文件生成器',
        creator: {
          username: 'dockerpro',
          displayName: 'Docker Pro',
          avatar: null
        },
        stats: {
          rating: 4.5,
          downloads: 1230,
          views: 4560,
          favorites: 76
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'free' as const
        },
        trendScore: 81.2
      },
      {
        rank: 5,
        _id: '10',
        title: 'GraphQL Schema Builder',
        description: 'GraphQL 架構設計和驗證工具',
        creator: {
          username: 'graphqldev',
          displayName: 'GraphQL Developer',
          avatar: null
        },
        stats: {
          rating: 4.4,
          downloads: 980,
          views: 3890,
          favorites: 54
        },
        media: {
          logo: null
        },
        pricing: {
          type: 'freemium' as const,
          price: 19.99
        },
        trendScore: 75.6
      }
    ]
  },
  topCreators: {
    title: '最受歡迎創作者',
    viewAllUrl: '/creators',
    items: [
      {
        rank: 1,
        _id: 'creator1',
        title: 'Dev Master',
        creator: {
          username: 'devmaster',
          displayName: 'Dev Master',
          avatar: null
        },
        stats: {
          rating: 4.9,
          downloads: 45230,
          views: 125670,
          favorites: 2340
        },
        creatorScore: 96.8
      },
      {
        rank: 2,
        _id: 'creator2',
        title: 'Code Genius',
        creator: {
          username: 'codegenius',
          displayName: 'Code Genius',
          avatar: null
        },
        stats: {
          rating: 4.8,
          downloads: 38920,
          views: 98450,
          favorites: 1890
        },
        creatorScore: 91.5
      },
      {
        rank: 3,
        _id: 'creator3',
        title: 'API Expert',
        creator: {
          username: 'apiexpert',
          displayName: 'API Expert',
          avatar: null
        },
        stats: {
          rating: 4.7,
          downloads: 29450,
          views: 76230,
          favorites: 1456
        },
        creatorScore: 87.2
      },
      {
        rank: 4,
        _id: 'creator4',
        title: 'React Developer',
        creator: {
          username: 'reactdev',
          displayName: 'React Developer',
          avatar: null
        },
        stats: {
          rating: 4.6,
          downloads: 22340,
          views: 65890,
          favorites: 1123
        },
        creatorScore: 82.9
      },
      {
        rank: 5,
        _id: 'creator5',
        title: 'Full Stack Pro',
        creator: {
          username: 'fullstackpro',
          displayName: 'Full Stack Pro',
          avatar: null
        },
        stats: {
          rating: 4.5,
          downloads: 18760,
          views: 54320,
          favorites: 987
        },
        creatorScore: 78.4
      }
    ]
  },
  newAuctions: {
    title: '新上架拍賣',
    viewAllUrl: '/auctions?sort=newest',
    items: []
  },
  successfulAuctions: {
    title: '拍賣成功',
    viewAllUrl: '/auctions?sort=successful',
    items: []
  }
};

export async function GET(request: NextRequest) {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));

    return NextResponse.json({
      success: true,
      data: {
        rankings: mockHomepageRankings,
        fromCache: false,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching homepage rankings:', error);
    
    return NextResponse.json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: '獲取排行榜數據失敗'
      }
    }, { status: 500 });
  }
}