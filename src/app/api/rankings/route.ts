import { NextRequest, NextResponse } from 'next/server';

// Mock data for different ranking types
const mockRankingData = {
  popular: [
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
    }
    // Add more items as needed
  ],
  newest: [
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
    }
    // Add more items as needed
  ],
  creators: [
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
    }
    // Add more items as needed
  ],
  trending: [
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
    }
    // Add more items as needed
  ]
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'popular';
    const limit = parseInt(searchParams.get('limit') || '10');
    const category = searchParams.get('category');

    // Validate type
    if (!['popular', 'newest', 'creators', 'trending'].includes(type)) {
      return NextResponse.json({
        success: false,
        error: {
          code: 'INVALID_TYPE',
          message: '無效的排行榜類型'
        }
      }, { status: 400 });
    }

    // Get data for the requested type
    let data = mockRankingData[type as keyof typeof mockRankingData] || [];

    // Apply category filter if specified
    if (category && type !== 'creators') {
      // In a real app, you would filter by category here
      // For now, we'll just return the same data
    }

    // Apply limit
    data = data.slice(0, limit);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));

    return NextResponse.json({
      success: true,
      data: {
        items: data,
        type,
        limit,
        category,
        fromCache: false,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching rankings:', error);
    
    return NextResponse.json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: '獲取排行榜數據失敗'
      }
    }, { status: 500 });
  }
}