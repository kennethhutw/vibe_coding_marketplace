import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'
import Dispute from '@/models/Dispute'
import Transaction from '@/models/Transaction'
import { connectDB } from '@/lib/db'

const CreateDisputeSchema = z.object({
  transactionId: z.string(),
  type: z.enum(['payment_issue', 'delivery_issue', 'quality_issue', 'fraud', 'other']),
  title: z.string().min(5).max(200),
  description: z.string().min(20).max(2000),
  evidence: z.array(z.object({
    type: z.enum(['text', 'image', 'document', 'link']),
    content: z.string()
  })).optional()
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
    const { transactionId, type, title, description, evidence = [] } = CreateDisputeSchema.parse(body)

    // Find the transaction
    const transaction = await Transaction.findById(transactionId).populate('user')
    if (!transaction) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      )
    }

    // Check if user is involved in the transaction
    const isTransactionUser = transaction.user._id.toString() === session.user.id
    
    if (!isTransactionUser) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to dispute this transaction' },
        { status: 403 }
      )
    }

    // Check if dispute already exists
    const existingDispute = await Dispute.findOne({ 
      transaction: transactionId,
      status: { $in: ['open', 'investigating', 'escalated'] }
    })

    if (existingDispute) {
      return NextResponse.json(
        { success: false, error: 'Dispute already exists for this transaction' },
        { status: 400 }
      )
    }

    // Determine respondent based on transaction type
    let respondent
    if (transaction.type === 'auction_payment') {
      // For auction payments, respondent is the seller (auction creator)
      const Auction = require('@/models/Auction').default
      const auction = await Auction.findById(transaction.relatedEntity.id)
      respondent = auction?.creator
    } else {
      // For investments/sponsorships, respondent is the app creator
      const App = require('@/models/App').default
      const app = await App.findById(transaction.relatedEntity.id)
      respondent = app?.creator
    }

    if (!respondent) {
      return NextResponse.json(
        { success: false, error: 'Could not determine dispute respondent' },
        { status: 400 }
      )
    }

    // Create dispute
    const dispute = new Dispute({
      transaction: transactionId,
      initiator: session.user.id,
      respondent,
      type,
      title,
      description,
      evidence: evidence.map(item => ({
        ...item,
        uploadedBy: session.user.id,
        uploadedAt: new Date()
      })),
      priority: type === 'fraud' ? 'urgent' : 'medium'
    })

    await dispute.save()

    // Update transaction dispute status
    transaction.disputeId = dispute._id
    transaction.disputeStatus = 'open'
    await transaction.save()

    // Populate the dispute for response
    await dispute.populate([
      { path: 'initiator', select: 'username displayName avatar' },
      { path: 'respondent', select: 'username displayName avatar' },
      { path: 'transaction', select: 'invoiceNumber amount currency type' }
    ])

    return NextResponse.json({
      success: true,
      data: { dispute }
    })

  } catch (error) {
    console.error('Create dispute error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create dispute' },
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
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const priority = searchParams.get('priority')

    // Build query
    const query: any = {}
    
    // For regular users, only show disputes they're involved in
    // For admins, show all disputes
    if (session.user.role !== 'admin') {
      query.$or = [
        { initiator: session.user.id },
        { respondent: session.user.id }
      ]
    }

    if (status) {
      query.status = status
    }

    if (type) {
      query.type = type
    }

    if (priority) {
      query.priority = priority
    }

    // Calculate pagination
    const skip = (page - 1) * limit

    // Get disputes with populated references
    const [disputes, total] = await Promise.all([
      Dispute.find(query)
        .populate('initiator', 'username displayName avatar')
        .populate('respondent', 'username displayName avatar')
        .populate('transaction', 'invoiceNumber amount currency type')
        .populate('assignedTo', 'username displayName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Dispute.countDocuments(query)
    ])

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    return NextResponse.json({
      success: true,
      data: {
        disputes,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: total,
          itemsPerPage: limit,
          hasNextPage,
          hasPrevPage
        }
      }
    })

  } catch (error) {
    console.error('Get disputes error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch disputes' },
      { status: 500 }
    )
  }
}