import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { verifyWebhookSignature } from '@/lib/stripe'
import Transaction from '@/models/Transaction'
import { connectDB } from '@/lib/db'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const headersList = headers()
    const signature = headersList.get('stripe-signature')

    if (!signature) {
      return NextResponse.json(
        { success: false, error: 'Missing stripe signature' },
        { status: 400 }
      )
    }

    // Verify webhook signature
    let event: Stripe.Event
    try {
      event = verifyWebhookSignature(body, signature)
    } catch (error) {
      console.error('Webhook signature verification failed:', error)
      return NextResponse.json(
        { success: false, error: 'Invalid signature' },
        { status: 400 }
      )
    }

    await connectDB()

    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent)
        break

      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent)
        break

      case 'payment_intent.canceled':
        await handlePaymentIntentCanceled(event.data.object as Stripe.PaymentIntent)
        break

      case 'charge.dispute.created':
        await handleChargeDisputeCreated(event.data.object as Stripe.Dispute)
        break

      case 'charge.dispute.updated':
        await handleChargeDisputeUpdated(event.data.object as Stripe.Dispute)
        break

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice)
        break

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription)
        break

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ success: true, received: true })

  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { success: false, error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  try {
    const transaction = await Transaction.findOne({
      stripePaymentIntentId: paymentIntent.id
    })

    if (!transaction) {
      console.error('Transaction not found for payment intent:', paymentIntent.id)
      return
    }

    // Update transaction with payment details
    const charge = paymentIntent.charges.data[0]
    if (charge) {
      transaction.stripeChargeId = charge.id
      transaction.paymentMethod = {
        type: 'card',
        last4: charge.payment_method_details?.card?.last4,
        brand: charge.payment_method_details?.card?.brand,
        country: charge.payment_method_details?.card?.country
      }
    }

    transaction.status = 'completed'
    transaction.processedAt = new Date()
    transaction.completedAt = new Date()

    await transaction.save()

    console.log('Payment intent succeeded for transaction:', transaction._id)

  } catch (error) {
    console.error('Error handling payment intent succeeded:', error)
  }
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  try {
    const transaction = await Transaction.findOne({
      stripePaymentIntentId: paymentIntent.id
    })

    if (!transaction) {
      console.error('Transaction not found for payment intent:', paymentIntent.id)
      return
    }

    transaction.status = 'failed'
    transaction.metadata = {
      ...transaction.metadata,
      failureReason: paymentIntent.last_payment_error?.message || 'Payment failed',
      failureCode: paymentIntent.last_payment_error?.code
    }

    await transaction.save()

    console.log('Payment intent failed for transaction:', transaction._id)

  } catch (error) {
    console.error('Error handling payment intent failed:', error)
  }
}

async function handlePaymentIntentCanceled(paymentIntent: Stripe.PaymentIntent) {
  try {
    const transaction = await Transaction.findOne({
      stripePaymentIntentId: paymentIntent.id
    })

    if (!transaction) {
      console.error('Transaction not found for payment intent:', paymentIntent.id)
      return
    }

    transaction.status = 'cancelled'
    transaction.metadata = {
      ...transaction.metadata,
      canceledAt: new Date(),
      cancelReason: paymentIntent.cancellation_reason || 'Payment canceled'
    }

    await transaction.save()

    console.log('Payment intent canceled for transaction:', transaction._id)

  } catch (error) {
    console.error('Error handling payment intent canceled:', error)
  }
}

async function handleChargeDisputeCreated(dispute: Stripe.Dispute) {
  try {
    // Find transaction by charge ID
    const transaction = await Transaction.findOne({
      stripeChargeId: dispute.charge
    })

    if (!transaction) {
      console.error('Transaction not found for charge:', dispute.charge)
      return
    }

    // Create dispute record in our system
    const Dispute = require('@/models/Dispute').default
    
    const newDispute = new Dispute({
      transaction: transaction._id,
      initiator: transaction.user, // Customer who initiated chargeback
      respondent: transaction.user, // This would need to be determined based on transaction type
      type: 'fraud', // Stripe disputes are typically fraud-related
      title: `Stripe Chargeback: ${dispute.reason}`,
      description: `A chargeback has been initiated through Stripe. Reason: ${dispute.reason}`,
      status: 'open',
      priority: 'high',
      metadata: {
        stripeDisputeId: dispute.id,
        stripeReason: dispute.reason,
        amount: dispute.amount,
        currency: dispute.currency,
        evidenceDeadline: dispute.evidence_details?.due_by
      }
    })

    await newDispute.save()

    // Update transaction
    transaction.disputeId = newDispute._id
    transaction.disputeStatus = 'open'
    transaction.metadata = {
      ...transaction.metadata,
      stripeDisputeId: dispute.id,
      disputeCreatedAt: new Date()
    }

    await transaction.save()

    console.log('Stripe dispute created for transaction:', transaction._id)

  } catch (error) {
    console.error('Error handling charge dispute created:', error)
  }
}

async function handleChargeDisputeUpdated(dispute: Stripe.Dispute) {
  try {
    // Find our dispute record
    const Dispute = require('@/models/Dispute').default
    const ourDispute = await Dispute.findOne({
      'metadata.stripeDisputeId': dispute.id
    })

    if (!ourDispute) {
      console.error('Dispute not found for Stripe dispute:', dispute.id)
      return
    }

    // Update dispute status based on Stripe status
    let newStatus = ourDispute.status
    if (dispute.status === 'won') {
      newStatus = 'resolved'
      ourDispute.resolution = {
        type: 'no_action',
        reason: 'Dispute won in our favor',
        resolvedBy: null, // System resolved
        resolvedAt: new Date()
      }
    } else if (dispute.status === 'lost') {
      newStatus = 'resolved'
      ourDispute.resolution = {
        type: 'refund',
        amount: dispute.amount,
        reason: 'Dispute lost, refund processed',
        resolvedBy: null, // System resolved
        resolvedAt: new Date()
      }
    }

    ourDispute.status = newStatus
    ourDispute.metadata = {
      ...ourDispute.metadata,
      stripeStatus: dispute.status,
      updatedAt: new Date()
    }

    await ourDispute.save()

    console.log('Stripe dispute updated:', dispute.id, 'Status:', dispute.status)

  } catch (error) {
    console.error('Error handling charge dispute updated:', error)
  }
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  try {
    // Handle subscription or recurring payment success
    console.log('Invoice payment succeeded:', invoice.id)
    
    // This would be used for subscription-based features if implemented
    // For now, just log the event
    
  } catch (error) {
    console.error('Error handling invoice payment succeeded:', error)
  }
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  try {
    // Handle subscription updates
    console.log('Subscription updated:', subscription.id, 'Status:', subscription.status)
    
    // This would be used for subscription-based features if implemented
    // For now, just log the event
    
  } catch (error) {
    console.error('Error handling subscription updated:', error)
  }
}