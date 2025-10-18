import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { stripe } from '@/lib/stripe'
import { z } from 'zod'
import Transaction from '@/models/Transaction'
import { connectDB } from '@/lib/db'

const ConfirmPaymentSchema = z.object({
  paymentIntentId: z.string(),
  transactionId: z.string()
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
    const { paymentIntentId, transactionId } = ConfirmPaymentSchema.parse(body)

    // Find the transaction
    const transaction = await Transaction.findById(transactionId)
    if (!transaction) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      )
    }

    // Verify ownership
    if (transaction.user.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, error: 'Not authorized' },
        { status: 403 }
      )
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
    
    if (paymentIntent.status === 'succeeded') {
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

      return NextResponse.json({
        success: true,
        data: {
          transaction: {
            id: transaction._id,
            status: transaction.status,
            amount: transaction.amount,
            currency: transaction.currency,
            invoiceNumber: transaction.invoiceNumber,
            completedAt: transaction.completedAt
          }
        }
      })
    } else {
      // Payment failed or still processing
      transaction.status = paymentIntent.status === 'processing' ? 'processing' : 'failed'
      await transaction.save()

      return NextResponse.json({
        success: false,
        error: 'Payment not completed',
        data: {
          status: paymentIntent.status,
          transactionId: transaction._id
        }
      }, { status: 400 })
    }

  } catch (error) {
    console.error('Confirm payment error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to confirm payment' },
      { status: 500 }
    )
  }
}