import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import FundingCampaign from '@/models/FundingCampaign';
import App from '@/models/App';
import { z } from 'zod';

const createCampaignSchema = z.object({
  appId: z.string().min(1),
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(2000),
  fundingGoal: z.number().min(100).max(1000000),
  deadline: z.string().datetime(),
  category: z.string().min(1),
  rewards: z.array(z.object({
    tier: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    minimumAmount: z.number().min(1),
    estimatedDelivery: z.string().datetime().optional(),
    maxBackers: z.number().min(1).optional()
  })).min(1),
  media: z.object({
    images: z.array(z.string()).optional(),
    videos: z.array(z.string()).optional()
  }).optional()
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    await dbConnect();

    const body = await request.json();
    const validatedData = createCampaignSchema.parse(body);

    // Verify app exists and user owns it
    const app = await App.findById(validatedData.appId);
    if (!app) {
      return NextResponse.json(
        { success: false, error: 'App not found' },
        { status: 404 }
      );
    }

    if (app.creator.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Check if there's already an active campaign for this app
    const existingCampaign = await FundingCampaign.findOne({
      app: validatedData.appId,
      status: { $in: ['active', 'draft'] }
    });

    if (existingCampaign) {
      return NextResponse.json(
        { success: false, error: 'App already has an active funding campaign' },
        { status: 409 }
      );
    }

    // Create funding campaign
    const campaign = new FundingCampaign({
      app: validatedData.appId,
      creator: session.user.id,
      title: validatedData.title,
      description: validatedData.description,
      fundingGoal: validatedData.fundingGoal,
      deadline: new Date(validatedData.deadline),
      category: validatedData.category,
      rewards: validatedData.rewards.map(reward => ({
        ...reward,
        estimatedDelivery: reward.estimatedDelivery ? new Date(reward.estimatedDelivery) : undefined,
        currentBackers: 0
      })),
      media: validatedData.media || { images: [] },
      status: 'draft'
    });

    await campaign.save();

    return NextResponse.json({
      success: true,
      data: { campaign }
    });

  } catch (error) {
    console.error('Create funding campaign error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid input data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const category = searchParams.get('category');
    const status = searchParams.get('status') || 'active';
    const sort = searchParams.get('sort') || 'trending';
    const skip = (page - 1) * limit;

    await dbConnect();

    // Build query
    const query: any = { status };
    if (category) {
      query.category = category;
    }

    // Build sort options
    let sortOptions: any = {};
    switch (sort) {
      case 'trending':
        sortOptions = { currentFunding: -1, totalBackers: -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      case 'ending_soon':
        sortOptions = { deadline: 1 };
        break;
      case 'most_funded':
        sortOptions = { currentFunding: -1 };
        break;
      default:
        sortOptions = { createdAt: -1 };
    }

    const campaigns = await FundingCampaign.find(query)
      .populate('app', 'title description media category')
      .populate('creator', 'username displayName avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    const total = await FundingCampaign.countDocuments(query);

    // Add computed fields
    const campaignsWithProgress = campaigns.map(campaign => ({
      ...campaign.toObject(),
      fundingProgress: Math.min((campaign.currentFunding / campaign.fundingGoal) * 100, 100),
      daysRemaining: Math.max(0, Math.ceil((new Date(campaign.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    }));

    return NextResponse.json({
      success: true,
      data: {
        campaigns: campaignsWithProgress,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get funding campaigns error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}