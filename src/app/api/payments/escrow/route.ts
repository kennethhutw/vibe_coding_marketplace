import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { capturePayment } from '@/lib/stripe'
import { z } from 'zod'
import Transaction from '@/models/Transaction'
import { connectDB } from '@/lib/db'

const EscrowActionSchema = z.object({
  transactionId: z.string(),
  action: z.enum(['release', 'extend', 'dispute']),
  reason: z.string().optional(),
  extensionDays: z.number().min(1).max(30).optional()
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
    const { transactionId, action, reason, extensionDays } = EscrowActionSchema.parse(body)

    const transaction = await Transaction.findById(transactionId)
      .populate('user')
      .populate({
        path: 'relatedEntity.id',
        populate: { path: 'creator' }
      })

    if (!transaction) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      )
    }

    // Check authorization based on action
    const isAdmin = session.user.role === 'admin'
    const isBuyer = transaction.user._id.toString() === session.user.id
    const isSeller = transaction.relatedEntity.id?.creator?._id.toString() === session.user.id

    switch (action) {
      case 'release':
        // Only buyer or admin can release escrow
        if (!isBuyer && !isAdmin) {
          return NextResponse.json(
            { success: false, error: 'Not authorized to release escrow' },
            { status: 403 }
          )
        }
        break

      case 'extend':
        // Only buyer can request extension
        if (!isBuyer) {
          return NextResponse.json(
            { success: false, error: 'Only buyer can request escrow extension' },
            { status: 403 }
          )
        }
        break

      case 'dispute':
        // Both buyer and seller can initiate dispute
        if (!isBuyer && !isSeller) {
          return NextResponse.json(
            { success: false, error: 'Not authorized to dispute this transaction' },
            { status: 403 }
          )
        }
        break
    }

    // Check if transaction is eligible for escrow actions
    if (transaction.status !== 'completed') {
      return NextResponse.json(
        { success: false, error: 'Transaction must be completed for escrow actions' },
        { status: 400 }
      )
    }

    if (transaction.escrowStatus !== 'held') {
      return NextResponse.json(
        { success: false, error: 'Escrow is not currently held' },
        { status: 400 }
      )
    }

    // Perform the requested action
    switch (action) {
      case 'release':
        await releaseEscrow(transaction, session.user.id, reason)
        break

      case 'extend':
        await extendEscrow(transaction, extensionDays!, reason)
        break

      case 'dispute':
        await initiateEscrowDispute(transaction, session.user.id, reason)
        break
    }

    await transaction.save()

    return NextResponse.json({
      success: true,
      data: {
        transaction: {
          id: transaction._id,
          escrowStatus: transaction.escrowStatus,
          escrowReleaseDate: transaction.escrowReleaseDate,
          disputeStatus: transaction.disputeStatus
        }
      }
    })

  } catch (error) {
    console.error('Escrow action error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to perform escrow action' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'held'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    // Build query
    const query: any = {
      escrowStatus: status,
      status: 'completed'
    }

    // For regular users, only show their transactions
    if (session.user.role !== 'admin') {
      query.$or = [
        { user: session.user.id },
        // Also include transactions where user is the seller
        // This would need to be implemented based on your data structure
      ]
    }

    const skip = (page - 1) * limit

    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .populate('user', 'username displayName avatar')
        .populate({
          path: 'relatedEntity.id',
          select: 'title description creator',
          populate: { path: 'creator', select: 'username displayName' }
        })
        .sort({ escrowReleaseDate: 1 })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments(query)
    ])

    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      success: true,
      data: {
        transactions,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: total,
          itemsPerPage: limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    })

  } catch (error) {
    console.error('Get escrow transactions error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch escrow transactions' },
      { status: 500 }
    )
  }
}

async function releaseEscrow(transaction: any, userId: string, reason?: string) {
  try {
    // Capture the payment in Stripe (release from hold)
    if (transaction.stripePaymentIntentId) {
      await capturePayment(transaction.stripePaymentIntentId)
    }

    transaction.escrowStatus = 'released'
    transaction.metadata = {
      ...transaction.metadata,
      escrowReleasedAt: new Date(),
      escrowReleasedBy: userId,
      escrowReleaseReason: reason || 'Manual release'
    }

    console.log('Escrow released for transaction:', transaction._id)
  } catch (error) {
    console.error('Error releasing escrow:', error)
    throw error
  }
}

async function extendEscrow(transaction: any, extensionDays: number, reason?: string) {
  const currentReleaseDate = transaction.escrowReleaseDate || new Date()
  const newReleaseDate = new Date(currentReleaseDate.getTime() + (extensionDays * 24 * 60 * 60 * 1000))

  transaction.escrowReleaseDate = newReleaseDate
  transaction.metadata = {
    ...transaction.metadata,
    escrowExtendedAt: new Date(),
    escrowExtensionDays: extensionDays,
    escrowExtensionReason: reason || 'Extension requested'
  }

  console.log('Escrow extended for transaction:', transaction._id, 'New release date:', newReleaseDate)
}

async function initiateEscrowDispute(transaction: any, userId: string, reason?: string) {
  transaction.escrowStatus = 'disputed'
  transaction.disputeStatus = 'open'
  transaction.metadata = {
    ...transaction.metadata,
    escrowDisputedAt: new Date(),
    escrowDisputedBy: userId,
    escrowDisputeReason: reason || 'Dispute initiated'
  }

  console.log('Escrow dispute initiated for transaction:', transaction._id)
}