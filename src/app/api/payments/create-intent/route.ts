import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createAuctionPaymentIntent, createInvestmentPaymentIntent, toCents } from '@/lib/stripe'
import { z } from 'zod'
import Transaction from '@/models/Transaction'
import Auction from '@/models/Auction'
import App from '@/models/App'
import { connectDB } from '@/lib/db'

const CreatePaymentIntentSchema = z.object({
  type: z.enum(['auction', 'investment', 'sponsorship']),
  amount: z.number().min(1),
  currency: z.string().default('USD'),
  relatedEntityId: z.string(),
  description: z.string().optional(),
  metadata: z.record(z.string()).optional()
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    const body = await request.json()
    const validatedData = CreatePaymentIntentSchema.parse(body)

    const { type, amount, currency, relatedEntityId, description, metadata = {} } = validatedData
    const amountInCents = toCents(amount)

    // Verify the related entity exists and user has permission
    let relatedEntity: any
    let entityType: string
    let paymentDescription: string

    if (type === 'auction') {
      relatedEntity = await Auction.findById(relatedEntityId).populate('app')
      if (!relatedEntity) {
        return NextResponse.json(
          { success: false, error: 'Auction not found' },
          { status: 404 }
        )
      }
      if (relatedEntity.status !== 'ended' || relatedEntity.winner?.toString() !== session.user.id) {
        return NextResponse.json(
          { success: false, error: 'Not authorized to pay for this auction' },
          { status: 403 }
        )
      }
      entityType = 'auction'
      paymentDescription = `Payment for auction: ${relatedEntity.title}`
    } else {
      // Investment or sponsorship
      relatedEntity = await App.findById(relatedEntityId)
      if (!relatedEntity) {
        return NextResponse.json(
          { success: false, error: 'App not found' },
          { status: 404 }
        )
      }
      entityType = 'app'
      paymentDescription = description || `${type} for: ${relatedEntity.title}`
    }

    // Create payment intent based on type
    let paymentIntent
    const paymentMetadata = {
      userId: session.user.id,
      type,
      relatedEntityId,
      entityType,
      ...metadata
    }

    if (type === 'auction') {
      paymentIntent = await createAuctionPaymentIntent(
        amountInCents,
        currency,
        paymentMetadata
      )
    } else {
      paymentIntent = await createInvestmentPaymentIntent(
        amountInCents,
        currency,
        paymentMetadata
      )
    }

    // Create transaction record
    const transaction = new Transaction({
      type: type === 'auction' ? 'auction_payment' : type,
      amount: amountInCents,
      currency: currency.toUpperCase(),
      user: session.user.id,
      relatedEntity: {
        type: entityType,
        id: relatedEntityId
      },
      stripePaymentIntentId: paymentIntent.id,
      description: paymentDescription,
      metadata: paymentMetadata,
      paymentMethod: {
        type: 'card' // Will be updated when payment is processed
      },
      fees: {
        platform: parseInt(paymentIntent.metadata.platformFee || '0'),
        payment: parseInt(paymentIntent.metadata.stripeFee || '0'),
        total: 0 // Will be calculated by pre-save middleware
      }
    })

    if (type === 'auction') {
      transaction.escrowStatus = 'held'
      transaction.escrowReleaseDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    }

    await transaction.save()

    return NextResponse.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        transactionId: transaction._id,
        amount: amountInCents,
        currency: currency.toUpperCase()
      }
    })

  } catch (error) {
    console.error('Create payment intent error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create payment intent' },
      { status: 500 }
    )
  }
}