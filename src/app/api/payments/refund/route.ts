import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createRefund } from '@/lib/stripe'
import { z } from 'zod'
import Transaction from '@/models/Transaction'
import Dispute from '@/models/Dispute'
import { connectDB } from '@/lib/db'

const RefundRequestSchema = z.object({
  transactionId: z.string(),
  amount: z.number().optional(), // Partial refund amount
  reason: z.enum(['requested_by_customer', 'duplicate', 'fraudulent']).optional(),
  disputeId: z.string().optional()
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
    const { transactionId, amount, reason = 'requested_by_customer', disputeId } = RefundRequestSchema.parse(body)

    // Find the transaction
    const transaction = await Transaction.findById(transactionId).populate('user')
    if (!transaction) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      )
    }

    // Check authorization - user can refund their own transactions, or admin can refund any
    const isOwner = transaction.user._id.toString() === session.user.id
    const isAdmin = session.user.role === 'admin'
    
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to refund this transaction' },
        { status: 403 }
      )
    }

    // Check if transaction can be refunded
    if (transaction.status !== 'completed') {
      return NextResponse.json(
        { success: false, error: 'Transaction must be completed to refund' },
        { status: 400 }
      )
    }

    if (transaction.status === 'refunded') {
      return NextResponse.json(
        { success: false, error: 'Transaction already refunded' },
        { status: 400 }
      )
    }

    if (!transaction.stripePaymentIntentId) {
      return NextResponse.json(
        { success: false, error: 'No payment intent found for this transaction' },
        { status: 400 }
      )
    }

    // Create refund in Stripe
    const refundAmount = amount ? Math.min(amount * 100, transaction.amount) : transaction.amount
    const stripeRefund = await createRefund(
      transaction.stripePaymentIntentId,
      refundAmount,
      reason
    )

    // Create refund transaction record
    const refundTransaction = new Transaction({
      type: 'refund',
      status: 'completed',
      amount: -refundAmount, // Negative amount for refund
      currency: transaction.currency,
      user: transaction.user._id,
      relatedEntity: transaction.relatedEntity,
      stripeRefundId: stripeRefund.id,
      stripePaymentIntentId: transaction.stripePaymentIntentId,
      description: `Refund for transaction ${transaction.invoiceNumber}`,
      metadata: {
        originalTransactionId: transaction._id,
        refundReason: reason,
        disputeId: disputeId || null
      },
      paymentMethod: transaction.paymentMethod,
      fees: {
        platform: 0, // No fees on refunds
        payment: 0,
        total: 0
      },
      processedAt: new Date(),
      completedAt: new Date()
    })

    await refundTransaction.save()

    // Update original transaction
    transaction.status = refundAmount === transaction.amount ? 'refunded' : 'completed'
    transaction.refundedAt = new Date()
    transaction.metadata = {
      ...transaction.metadata,
      refundTransactionId: refundTransaction._id,
      refundAmount: refundAmount,
      partialRefund: refundAmount < transaction.amount
    }

    await transaction.save()

    // Update dispute if provided
    if (disputeId) {
      const dispute = await Dispute.findById(disputeId)
      if (dispute) {
        dispute.resolution = {
          type: refundAmount === transaction.amount ? 'refund' : 'partial_refund',
          amount: refundAmount,
          reason: `Refund processed: ${reason}`,
          resolvedBy: session.user.id,
          resolvedAt: new Date()
        }
        dispute.status = 'resolved'
        await dispute.save()
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        refund: {
          id: refundTransaction._id,
          amount: refundAmount,
          currency: transaction.currency,
          status: 'completed',
          stripeRefundId: stripeRefund.id,
          originalTransactionId: transaction._id
        },
        originalTransaction: {
          id: transaction._id,
          status: transaction.status,
          refundedAt: transaction.refundedAt
        }
      }
    })

  } catch (error) {
    console.error('Refund error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to process refund' },
      { status: 500 }
    )
  }
}