import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Transaction from '@/models/Transaction'
import { connectDB } from '@/lib/db'

interface RouteParams {
  params: {
    id: string
  }
}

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

    const transaction = await Transaction.findById(params.id)
      .populate('user', 'username email displayName avatar')
      .populate({
        path: 'relatedEntity.id',
        select: 'title name description creator'
      })
      .populate('disputeId')

    if (!transaction) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      )
    }

    // Check authorization
    const isOwner = transaction.user._id.toString() === session.user.id
    const isAdmin = session.user.role === 'admin'
    
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to view this transaction' },
        { status: 403 }
      )
    }

    return NextResponse.json({
      success: true,
      data: { transaction }
    })

  } catch (error) {
    console.error('Get transaction error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch transaction' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      )
    }

    await connectDB()

    const body = await request.json()
    const { status, escrowStatus, metadata } = body

    const transaction = await Transaction.findById(params.id)
    if (!transaction) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      )
    }

    // Update allowed fields
    if (status && ['pending', 'processing', 'completed', 'failed', 'cancelled'].includes(status)) {
      transaction.status = status
      if (status === 'completed' && !transaction.completedAt) {
        transaction.completedAt = new Date()
      }
    }

    if (escrowStatus && ['held', 'released', 'disputed'].includes(escrowStatus)) {
      transaction.escrowStatus = escrowStatus
      if (escrowStatus === 'released' && transaction.status === 'completed') {
        // Release escrow - this would trigger actual fund transfer
        transaction.metadata = {
          ...transaction.metadata,
          escrowReleasedAt: new Date(),
          escrowReleasedBy: session.user.id
        }
      }
    }

    if (metadata) {
      transaction.metadata = { ...transaction.metadata, ...metadata }
    }

    await transaction.save()

    return NextResponse.json({
      success: true,
      data: { transaction }
    })

  } catch (error) {
    console.error('Update transaction error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update transaction' },
      { status: 500 }
    )
  }
}