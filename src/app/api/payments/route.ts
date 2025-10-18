import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PaymentService } from '@/lib/payment-service'
import { z } from 'zod'

// Schema for creating auction payment
const AuctionPaymentSchema = z.object({
  auctionId: z.string().min(1),
  amount: z.number().min(1)
})

// Schema for creating investment payment
const InvestmentPaymentSchema = z.object({
  appId: z.string().min(1),
  amount: z.number().min(1),
  type: z.enum(['investment', 'sponsorship']),
  message: z.string().optional(),
  isAnonymous: z.boolean().default(false)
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

    const body = await request.json()
    const { searchParams } = new URL(request.url)
    const paymentType = searchParams.get('type')

    if (paymentType === 'auction') {
      // Validate auction payment data
      const validatedData = AuctionPaymentSchema.parse(body)
      
      const result = await PaymentService.createAuctionPayment(
        validatedData.auctionId,
        session.user.id,
        validatedData.amount
      )
      
      return NextResponse.json({
        success: true,
        data: {
          transactionId: result.transaction._id,
          clientSecret: result.clientSecret,
          amount: validatedData.amount,
          fees: result.transaction.fees
        }
      })
      
    } else if (paymentType === 'investment') {
      // Validate investment payment data
      const validatedData = InvestmentPaymentSchema.parse(body)
      
      const result = await PaymentService.createInvestmentPayment(
        validatedData.appId,
        session.user.id,
        validatedData.amount,
        validatedData.type,
        validatedData.message,
        validatedData.isAnonymous
      )
      
      return NextResponse.json({
        success: true,
        data: {
          transactionId: result.transaction._id,
          investmentId: result.investment._id,
          clientSecret: result.clientSecret,
          amount: validatedData.amount,
          fees: result.transaction.fees
        }
      })
      
    } else {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_TYPE', message: 'Invalid payment type' } },
        { status: 400 }
      )
    }

  } catch (error) {
    console.error('Payment creation error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid request data', details: error.errors } },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create payment' } },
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

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const type = searchParams.get('type')
    const status = searchParams.get('status')
    const dateRange = searchParams.get('dateRange')

    const filters = {
      ...(type && { type }),
      ...(status && { status }),
      ...(dateRange && { dateRange })
    }

    const result = await PaymentService.getTransactionHistory(
      session.user.id,
      page,
      limit,
      filters
    )

    return NextResponse.json({
      success: true,
      data: result
    })

  } catch (error) {
    console.error('Transaction history error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch transaction history' } },
      { status: 500 }
    )
  }
}