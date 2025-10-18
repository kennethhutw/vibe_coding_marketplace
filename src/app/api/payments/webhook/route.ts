import { NextRequest, NextResponse } from 'next/server'
import { verifyWebhookSignature } from '@/lib/stripe'
import { PaymentService } from '@/lib/payment-service'
import Transaction from '@/models/Transaction'
import connectDB from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')
    
    if (!signature) {
      return NextResponse.json(
        { error: 'Missing stripe-signature header' },
        { status: 400 }
      )
    }

    // Verify webhook signature
    const event = verifyWebhookSignature(body, signature)
    
    console.log('Stripe webhook event:', event.type)

    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object)
        break
        
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object)
        break
        
      case 'payment_intent.canceled':
        await handlePaymentCanceled(event.data.object)
        break
        
      case 'charge.dispute.created':
        await handleDisputeCreated(event.data.object)
        break
        
      case 'invoice.payment_succeeded':
        // Handle subscription payments if needed
        break
        
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 400 }
    )
  }
}

async function handlePaymentSucceeded(paymentIntent: any) {
  try {
    await PaymentService.processSuccessfulPayment(paymentIntent.id)
    console.log(`Payment succeeded: ${paymentIntent.id}`)
  } catch (error) {
    console.error('Error handling payment success:', error)
  }
}

async function handlePaymentFailed(paymentIntent: any) {
  try {
    await connectDB()
    
    const transaction = await Transaction.findOne({ 
      stripePaymentIntentId: paymentIntent.id 
    })
    
    if (transaction) {
      transaction.status = 'failed'
      transaction.metadata = {
        ...transaction.metadata,
        failureReason: paymentIntent.last_payment_error?.message || 'Payment failed',
        failedAt: new Date().toISOString()
      }
      await transaction.save()
    }
    
    console.log(`Payment failed: ${paymentIntent.id}`)
  } catch (error) {
    console.error('Error handling payment failure:', error)
  }
}

async function handlePaymentCanceled(paymentIntent: any) {
  try {
    await connectDB()
    
    const transaction = await Transaction.findOne({ 
      stripePaymentIntentId: paymentIntent.id 
    })
    
    if (transaction) {
      transaction.status = 'cancelled'
      transaction.metadata = {
        ...transaction.metadata,
        canceledAt: new Date().toISOString()
      }
      await transaction.save()
    }
    
    console.log(`Payment canceled: ${paymentIntent.id}`)
  } catch (error) {
    console.error('Error handling payment cancellation:', error)
  }
}

async function handleDisputeCreated(charge: any) {
  try {
    await connectDB()
    
    const transaction = await Transaction.findOne({ 
      stripeChargeId: charge.id 
    })
    
    if (transaction) {
      transaction.disputeStatus = 'open'
      transaction.metadata = {
        ...transaction.metadata,
        stripeDisputeId: charge.dispute,
        disputeCreatedAt: new Date().toISOString()
      }
      await transaction.save()
    }
    
    console.log(`Dispute created for charge: ${charge.id}`)
  } catch (error) {
    console.error('Error handling dispute creation:', error)
  }
}