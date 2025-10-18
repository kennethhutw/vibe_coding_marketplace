import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get('campaignId');
    const appId = searchParams.get('appId');
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '50');

    await dbConnect();

    // Build query
    const query: any = { status: 'completed' };
    
    if (campaignId) {
      query.campaign = campaignId;
    }
    
    if (appId) {
      query.app = appId;
    }
    
    if (type && type !== 'all') {
      query.type = type;
    }

    // Get backers with populated investor data
    const backers = await Investment.find(query)
      .populate('investor', 'username displayName avatar')
      .populate('app', 'title')
      .sort({ amount: -1, createdAt: -1 })
      .limit(limit);

    // Get aggregated stats
    const stats = await Investment.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalBackers: { $sum: 1 },
          averageAmount: { $avg: '$amount' }
        }
      }
    ]);

    const statsData = stats[0] || { totalAmount: 0, totalBackers: 0, averageAmount: 0 };

    // Format backers data for public display
    const publicBackers = backers.map(backer => ({
      _id: backer._id,
      investor: backer.isAnonymous ? null : backer.investor,
      amount: backer.amount,
      message: backer.message,
      rewardTier: backer.rewardTier,
      isAnonymous: backer.isAnonymous,
      createdAt: backer.createdAt,
      app: backer.app
    }));

    return NextResponse.json({
      success: true,
      data: {
        backers: publicBackers,
        totalAmount: statsData.totalAmount,
        totalBackers: statsData.totalBackers,
        averageAmount: statsData.averageAmount
      }
    });

  } catch (error) {
    console.error('Get backers error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}