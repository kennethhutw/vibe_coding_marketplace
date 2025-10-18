import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PaymentService } from '@/lib/payment-service'
import Dispute from '@/models/Dispute'
import connectDB from '@/lib/db'
import { ObjectId } from 'mongodb'
import { z } from 'zod'

const CreateDisputeSchema = z.object({
  transactionId: z.string().min(1),
  type: z.enum(['payment_issue', 'delivery_issue', 'quality_issue', 'fraud', 'other']),
  title: z.string().min(5).max(200),
  description: z.string().min(20).max(2000),
  evidence: z.array(z.object({
    type: z.enum(['text', 'image', 'document', 'link']),
    content: z.string().min(1)
  })).optional().default([])
})

const AddMessageSchema = z.object({
  disputeId: z.string().min(1),
  message: z.string().min(1).max(1000)
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    const body = await request.json()

    if (action === 'create') {
      const validatedData = CreateDisputeSchema.parse(body)
      
      const dispute = await PaymentService.createDispute(
        validatedData.transactionId,
        session.user.id,
        validatedData.type,
        validatedData.title,
        validatedData.description,
        validatedData.evidence
      )
      
      return NextResponse.json({
        success: true,
        data: {
          disputeId: dispute._id,
          status: dispute.status,
          type: dispute.type,
          title: dispute.title
        }
      })
      
    } else if (action === 'message') {
      const validatedData = AddMessageSchema.parse(body)
      
      await connectDB()
      
      const dispute = await Dispute.findById(validatedData.disputeId)
      if (!dispute) {
        return NextResponse.json(
          { success: false, error: { code: 'NOT_FOUND', message: 'Dispute not found' } },
          { status: 404 }
        )
      }
      
      // Check if user is involved in the dispute
      const isInvolved = dispute.initiator.toString() === session.user.id || 
                        dispute.respondent.toString() === session.user.id ||
                        session.user.role === 'admin'
      
      if (!isInvolved) {
        return NextResponse.json(
          { success: false, error: { code: 'FORBIDDEN', message: 'Not authorized to add messages to this dispute' } },
          { status: 403 }
        )
      }
      
      dispute.messages.push({
        sender: new ObjectId(session.user.id),
        message: validatedData.message,
        timestamp: new Date(),
        isInternal: session.user.role === 'admin'
      })
      
      await dispute.save()
      
      return NextResponse.json({
        success: true,
        data: {
          messageId: dispute.messages[dispute.messages.length - 1]._id,
          timestamp: dispute.messages[dispute.messages.length - 1].timestamp
        }
      })
      
    } else {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_ACTION', message: 'Invalid action specified' } },
        { status: 400 }
      )
    }

  } catch (error) {
    console.error('Dispute handling error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid request data', details: error.errors } },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to handle dispute' } },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    await connectDB()
    
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    
    const skip = (page - 1) * limit
    
    // Build query based on user role
    let query: any = {}
    
    if (session.user.role === 'admin') {
      // Admins can see all disputes
      if (status) query.status = status
      if (type) query.type = type
    } else {
      // Regular users can only see disputes they're involved in
      query.$or = [
        { initiator: new ObjectId(session.user.id) },
        { respondent: new ObjectId(session.user.id) }
      ]
      if (status) query.status = status
      if (type) query.type = type
    }
    
    const disputes = await Dispute.find(query)
      .populate('initiator', 'username displayName avatar')
      .populate('respondent', 'username displayName avatar')
      .populate('transaction')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
    
    const totalCount = await Dispute.countDocuments(query)
    const totalPages = Math.ceil(totalCount / limit)
    
    return NextResponse.json({
      success: true,
      data: {
        disputes,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: totalCount,
          itemsPerPage: limit
        }
      }
    })

  } catch (error) {
    console.error('Dispute listing error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch disputes' } },
      { status: 500 }
    )
  }
}