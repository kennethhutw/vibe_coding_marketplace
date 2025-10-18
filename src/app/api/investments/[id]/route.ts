import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Investment from '@/models/Investment'
import { connectDB } from '@/lib/db'
import { z } from 'zod'

const UpdateInvestmentSchema = z.object({
  status: z.enum(['pending', 'completed', 'refunded']).optional(),
  message: z.string().optional(),
  isAnonymous: z.boolean().optional()
})

// GET /api/investments/[id] - Get specific investment
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const investment = await Investment.findById(params.id)
      .populate('app', 'title description media.logo creator')
      .populate('investor', 'username displayName avatar')
      .lean()

    if (!investment) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Investment not found' } },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: investment
    })
  } catch (error) {
    console.error('Error fetching investment:', error)
    return NextResponse.json(
      { success: false, error: { code: 'FETCH_ERROR', message: 'Failed to fetch investment' } },
      { status: 500 }
    )
  }
}

// PATCH /api/investments/[id] - Update investment
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    await connectDB()
    
    const investment = await Investment.findById(params.id)
    if (!investment) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Investment not found' } },
        { status: 404 }
      )
    }

    // Check if user owns this investment or is admin
    if (investment.investor.toString() !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'Access denied' } },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = UpdateInvestmentSchema.parse(body)

    // Update investment
    Object.assign(investment, validatedData)
    if (validatedData.status === 'completed') {
      investment.completedAt = new Date()
    }
    
    await investment.save()

    // Populate the response
    await investment.populate('app', 'title description media.logo')
    await investment.populate('investor', 'username displayName avatar')

    return NextResponse.json({
      success: true,
      data: investment
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: error.errors[0].message } },
        { status: 400 }
      )
    }

    console.error('Error updating investment:', error)
    return NextResponse.json(
      { success: false, error: { code: 'UPDATE_ERROR', message: 'Failed to update investment' } },
      { status: 500 }
    )
  }
}

// DELETE /api/investments/[id] - Cancel investment (only if pending)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    await connectDB()
    
    const investment = await Investment.findById(params.id)
    if (!investment) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Investment not found' } },
        { status: 404 }
      )
    }

    // Check if user owns this investment or is admin
    if (investment.investor.toString() !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'Access denied' } },
        { status: 403 }
      )
    }

    // Only allow cancellation if pending
    if (investment.status !== 'pending') {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_STATUS', message: 'Can only cancel pending investments' } },
        { status: 400 }
      )
    }

    await Investment.findByIdAndDelete(params.id)

    return NextResponse.json({
      success: true,
      message: 'Investment cancelled successfully'
    })
  } catch (error) {
    console.error('Error cancelling investment:', error)
    return NextResponse.json(
      { success: false, error: { code: 'DELETE_ERROR', message: 'Failed to cancel investment' } },
      { status: 500 }
    )
  }
}