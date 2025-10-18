import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';
import FundingCampaign from '@/models/FundingCampaign';
import User from '@/models/User';
import { createPaymentIntent } from '@/lib/stripe';
import { z } from 'zod';

const investmentSchema = z.object({
  campaignId: z.string().min(1),
  amount: z.number().min(1).max(100000),
  rewardTier: z.string().optional(),
  message: z.string().optional(),
  isAnonymous: z.boolean().default(false)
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
    const validatedData = investmentSchema.parse(body);

    // Verify campaign exists and is active
    const campaign = await FundingCampaign.findById(validatedData.campaignId);
    if (!campaign) {
      return NextResponse.json(
        { success: false, error: 'Campaign not found' },
        { status: 404 }
      );
    }

    if (!campaign.isActive()) {
      return NextResponse.json(
        { success: false, error: 'Campaign is not active' },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Validate reward tier if specified
    if (validatedData.rewardTier) {
      const reward = campaign.rewards.find(r => r.tier === validatedData.rewardTier);
      if (!reward) {
        return NextResponse.json(
          { success: false, error: 'Invalid reward tier' },
          { status: 400 }
        );
      }

      if (validatedData.amount < reward.minimumAmount) {
        return NextResponse.json(
          { success: false, error: `Minimum amount for this reward is $${reward.minimumAmount}` },
          { status: 400 }
        );
      }

      // Check if reward tier is still available
      if (reward.maxBackers && reward.currentBackers >= reward.maxBackers) {
        return NextResponse.json(
          { success: false, error: 'This reward tier is no longer available' },
          { status: 400 }
        );
      }
    }

    // Create payment intent with Stripe
    const paymentIntent = await createPaymentIntent({
      amount: validatedData.amount * 100, // Convert to cents
      currency: 'usd',
      metadata: {
        type: 'investment',
        campaignId: validatedData.campaignId,
        userId: session.user.id,
        rewardTier: validatedData.rewardTier || '',
        isAnonymous: validatedData.isAnonymous.toString()
      }
    });

    // Create investment record
    const investment = new Investment({
      app: campaign.app,
      investor: session.user.id,
      type: 'investment',
      amount: validatedData.amount,
      currency: 'USD',
      message: validatedData.message,
      isAnonymous: validatedData.isAnonymous,
      status: 'pending',
      paymentIntentId: paymentIntent.id,
      rewardTier: validatedData.rewardTier
    });

    await investment.save();

    return NextResponse.json({
      success: true,
      data: {
        investment: investment._id,
        clientSecret: paymentIntent.client_secret
      }
    });

  } catch (error) {
    console.error('Investment creation error:', error);
    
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
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const type = searchParams.get('type');
    const skip = (page - 1) * limit;

    await dbConnect();

    const query: any = { investor: session.user.id };
    if (type) {
      query.type = type;
    }

    const investments = await Investment.find(query)
      .populate('app', 'title description media')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Investment.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: {
        investments,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get investments error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}