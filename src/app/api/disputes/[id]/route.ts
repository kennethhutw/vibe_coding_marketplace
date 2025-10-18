import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'
import Dispute from '@/models/Dispute'
import Transaction from '@/models/Transaction'
import { connectDB } from '@/lib/db'

interface RouteParams {
  params: {
    id: string
  }
}

const UpdateDisputeSchema = z.object({
  status: z.enum(['open', 'investigating', 'resolved', 'escalated', 'closed']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  assignedTo: z.string().optional(),
  resolution: z.object({
    type: z.enum(['refund', 'partial_refund', 'no_action', 'mediation', 'escalation']),
    amount: z.number().optional(),
    reason: z.string()
  }).optional()
})

const AddMessageSchema = z.object({
  message: z.string().min(1).max(1000),
  isInternal: z.boolean().default(false)
})

const AddEvidenceSchema = z.object({
  type: z.enum(['text', 'image', 'document', 'link']),
  content: z.string()
})

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await connectDB()

    const dispute = await Dispute.findById(params.id)
      .populate('initiator', 'username displayName avatar')
      .populate('respondent', 'username displayName avatar')
      .populate('transaction', 'invoiceNumber amount currency type description')
      .populate('assignedTo', 'username displayName avatar')
      .populate('messages.sender', 'username displayName avatar')
      .populate('evidence.uploadedBy', 'username displayName')

    if (!dispute) {
      return NextResponse.json(
        { success: false, error: 'Dispute not found' },
        { status: 404 }
      )
    }

    // Check authorization
    const isInvolved = dispute.initiator._id.toString() === session.user.id || 
                     dispute.respondent._id.toString() === session.user.id
    const isAdmin = session.user.role === 'admin'
    const isAssigned = dispute.assignedTo?._id.toString() === session.user.id
    
    if (!isInvolved && !isAdmin && !isAssigned) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to view this dispute' },
        { status: 403 }
      )
    }

    // Filter internal messages for non-admin users
    if (!isAdmin && !isAssigned) {
      dispute.messages = dispute.messages.filter(msg => !msg.isInternal)
    }

    return NextResponse.json({
      success: true,
      data: { dispute }
    })

  } catch (error) {
    console.error('Get dispute error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch dispute' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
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
    const { status, priority, assignedTo, resolution } = UpdateDisputeSchema.parse(body)

    const dispute = await Dispute.findById(params.id)
    if (!dispute) {
      return NextResponse.json(
        { success: false, error: 'Dispute not found' },
        { status: 404 }
      )
    }

    // Check authorization - only admins can update dispute status
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      )
    }

    // Update fields
    if (status) {
      dispute.status = status
    }

    if (priority) {
      dispute.priority = priority
    }

    if (assignedTo) {
      dispute.assignedTo = assignedTo
    }

    if (resolution) {
      dispute.resolution = {
        ...resolution,
        resolvedBy: session.user.id,
        resolvedAt: new Date()
      }
      
      if (status !== 'resolved') {
        dispute.status = 'resolved'
      }

      // Update transaction dispute status
      const transaction = await Transaction.findById(dispute.transaction)
      if (transaction) {
        transaction.disputeStatus = 'resolved'
        await transaction.save()
      }
    }

    await dispute.save()

    // Populate for response
    await dispute.populate([
      { path: 'initiator', select: 'username displayName avatar' },
      { path: 'respondent', select: 'username displayName avatar' },
      { path: 'assignedTo', select: 'username displayName avatar' },
      { path: 'resolution.resolvedBy', select: 'username displayName' }
    ])

    return NextResponse.json({
      success: true,
      data: { dispute }
    })

  } catch (error) {
    console.error('Update dispute error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to update dispute' },
      { status: 500 }
    )
  }
}

// Add message to dispute
export async function POST(request: NextRequest, { params }: RouteParams) {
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
    const action = body.action

    const dispute = await Dispute.findById(params.id)
    if (!dispute) {
      return NextResponse.json(
        { success: false, error: 'Dispute not found' },
        { status: 404 }
      )
    }

    // Check authorization
    const isInvolved = dispute.initiator.toString() === session.user.id || 
                     dispute.respondent.toString() === session.user.id
    const isAdmin = session.user.role === 'admin'
    const isAssigned = dispute.assignedTo?.toString() === session.user.id
    
    if (!isInvolved && !isAdmin && !isAssigned) {
      return NextResponse.json(
        { success: false, error: 'Not authorized' },
        { status: 403 }
      )
    }

    if (action === 'add_message') {
      const { message, isInternal } = AddMessageSchema.parse(body)
      
      // Only admins and assigned users can add internal messages
      const canAddInternal = isAdmin || isAssigned
      const messageIsInternal = isInternal && canAddInternal

      dispute.messages.push({
        sender: session.user.id,
        message,
        isInternal: messageIsInternal,
        timestamp: new Date()
      })

      await dispute.save()

      return NextResponse.json({
        success: true,
        data: { message: 'Message added successfully' }
      })
    }

    if (action === 'add_evidence') {
      const { type, content } = AddEvidenceSchema.parse(body)

      dispute.evidence.push({
        type,
        content,
        uploadedBy: session.user.id,
        uploadedAt: new Date()
      })

      await dispute.save()

      return NextResponse.json({
        success: true,
        data: { message: 'Evidence added successfully' }
      })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Dispute action error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to perform action' },
      { status: 500 }
    )
  }
}