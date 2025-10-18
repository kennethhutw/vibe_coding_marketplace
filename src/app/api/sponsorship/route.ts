import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';
import App from '@/models/App';
import User from '@/models/User';
import { createPaymentIntent } from '@/lib/stripe';
import { z } from 'zod';

const sponsorshipSchema = z.object({
  appId: z.string().min(1),
  amount: z.number().min(1).max(10000),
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
    const validatedData = sponsorshipSchema.parse(body);

    // Verify app exists
    const app = await App.findById(validatedData.appId);
    if (!app) {
      return NextResponse.json(
        { success: false, error: 'App not found' },
        { status: 404 }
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

    // Create payment intent with Stripe
    const paymentIntent = await createPaymentIntent({
      amount: validatedData.amount * 100, // Convert to cents
      currency: 'usd',
      metadata: {
        type: 'sponsorship',
        appId: validatedData.appId,
        userId: session.user.id,
        isAnonymous: validatedData.isAnonymous.toString()
      }
    });

    // Create investment record
    const investment = new Investment({
      app: validatedData.appId,
      investor: session.user.id,
      type: 'sponsorship',
      amount: validatedData.amount,
      currency: 'USD',
      message: validatedData.message,
      isAnonymous: validatedData.isAnonymous,
      status: 'pending',
      paymentIntentId: paymentIntent.id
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
    console.error('Sponsorship creation error:', error);
    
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
    const appId = searchParams.get('appId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    await dbConnect();

    const query: any = { type: 'sponsorship', status: 'completed' };
    if (appId) {
      query.app = appId;
    }

    const sponsorships = await Investment.find(query)
      .populate('investor', 'username displayName avatar')
      .populate('app', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Investment.countDocuments(query);

    // Filter out anonymous sponsorships for public display
    const publicSponsorships = sponsorships.map(sponsorship => ({
      _id: sponsorship._id,
      amount: sponsorship.amount,
      message: sponsorship.message,
      createdAt: sponsorship.createdAt,
      investor: sponsorship.isAnonymous ? null : sponsorship.investor,
      app: sponsorship.app
    }));

    return NextResponse.json({
      success: true,
      data: {
        sponsorships: publicSponsorships,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get sponsorships error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}