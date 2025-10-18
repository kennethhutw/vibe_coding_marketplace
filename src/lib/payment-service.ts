import { 
  stripe, 
  createAuctionPaymentIntent, 
  createInvestmentPaymentIntent,
  capturePayment,
  createRefund,
  calculateFees,
  toCents,
  STRIPE_CONFIG
} from './stripe'
import Transaction from '@/models/Transaction'
import Auction from '@/models/Auction'
import Investment from '@/models/Investment'
import Dispute from '@/models/Dispute'
import connectDB from './db'
import { ObjectId } from 'mongodb'

export class PaymentService {
  // Create payment for auction
  static async createAuctionPayment(
    auctionId: string,
    userId: string,
    amount: number
  ) {
    await connectDB()
    
    try {
      // Verify auction exists and user is the winner
      const auction = await Auction.findById(auctionId).populate('app')
      if (!auction) {
        throw new Error('Auction not found')
      }
      
      if (auction.winner?.toString() !== userId) {
        throw new Error('User is not the winner of this auction')
      }
      
      if (auction.paymentStatus === 'completed') {
        throw new Error('Payment already completed')
      }
      
      // Calculate fees
      const fees = calculateFees(toCents(amount))
      
      // Create Stripe payment intent
      const paymentIntent = await createAuctionPaymentIntent(
        toCents(amount),
        'usd',
        {
          auctionId,
          userId,
          appId: auction.app._id.toString(),
          creatorId: auction.creator.toString(),
        }
      )
      
      // Create transaction record
      const transaction = new Transaction({
        type: 'auction_payment',
        status: 'pending',
        amount: toCents(amount),
        currency: 'USD',
        fees: {
          platform: fees.platformFee,
          payment: fees.stripeFee,
          total: fees.totalFees
        },
        user: new ObjectId(userId),
        relatedEntity: {
          type: 'auction',
          id: new ObjectId(auctionId)
        },
        paymentMethod: {
          type: 'card'
        },
        stripePaymentIntentId: paymentIntent.id,
        escrowStatus: 'held',
        escrowReleaseDate: new Date(Date.now() + STRIPE_CONFIG.escrow.holdPeriod),
        description: `拍賣付款 - ${auction.title}`,
        metadata: {
          auctionTitle: auction.title,
          appId: auction.app._id.toString(),
          creatorId: auction.creator.toString(),
        }
      })
      
      await transaction.save()
      
      // Update auction payment status
      auction.paymentStatus = 'pending'
      await auction.save()
      
      return {
        transaction,
        paymentIntent,
        clientSecret: paymentIntent.client_secret
      }
    } catch (error) {
      console.error('Error creating auction payment:', error)
      throw error
    }
  }
  
  // Create payment for investment/sponsorship
  static async createInvestmentPayment(
    appId: string,
    userId: string,
    amount: number,
    type: 'investment' | 'sponsorship',
    message?: string,
    isAnonymous: boolean = false
  ) {
    await connectDB()
    
    try {
      // Calculate fees
      const fees = calculateFees(toCents(amount))
      
      // Create Stripe payment intent
      const paymentIntent = await createInvestmentPaymentIntent(
        toCents(amount),
        'usd',
        {
          appId,
          userId,
          type,
          isAnonymous: isAnonymous.toString(),
        }
      )
      
      // Create investment record
      const investment = new Investment({
        app: new ObjectId(appId),
        investor: new ObjectId(userId),
        type,
        amount: toCents(amount),
        currency: 'USD',
        message,
        isAnonymous,
        status: 'pending',
        paymentIntentId: paymentIntent.id
      })
      
      await investment.save()
      
      // Create transaction record
      const transaction = new Transaction({
        type,
        status: 'pending',
        amount: toCents(amount),
        currency: 'USD',
        fees: {
          platform: fees.platformFee,
          payment: fees.stripeFee,
          total: fees.totalFees
        },
        user: new ObjectId(userId),
        relatedEntity: {
          type: 'investment',
          id: investment._id
        },
        paymentMethod: {
          type: 'card'
        },
        stripePaymentIntentId: paymentIntent.id,
        description: `${type === 'investment' ? '投資' : '贊助'} - 應用程式`,
        metadata: {
          appId,
          investmentId: investment._id.toString(),
          type,
          isAnonymous: isAnonymous.toString(),
        }
      })
      
      await transaction.save()
      
      return {
        investment,
        transaction,
        paymentIntent,
        clientSecret: paymentIntent.client_secret
      }
    } catch (error) {
      console.error('Error creating investment payment:', error)
      throw error
    }
  }
  
  // Process successful payment
  static async processSuccessfulPayment(paymentIntentId: string) {
    await connectDB()
    
    try {
      // Find transaction
      const transaction = await Transaction.findOne({ stripePaymentIntentId: paymentIntentId })
      if (!transaction) {
        throw new Error('Transaction not found')
      }
      
      // Update transaction status
      transaction.status = 'completed'
      transaction.processedAt = new Date()
      transaction.completedAt = new Date()
      
      // Get payment method details from Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
      if (paymentIntent.payment_method) {
        const paymentMethod = await stripe.paymentMethods.retrieve(
          paymentIntent.payment_method as string
        )
        
        if (paymentMethod.card) {
          transaction.paymentMethod = {
            type: 'card',
            last4: paymentMethod.card.last4,
            brand: paymentMethod.card.brand,
            country: paymentMethod.card.country || undefined
          }
        }
      }
      
      await transaction.save()
      
      // Update related entities
      if (transaction.type === 'auction_payment') {
        await Auction.findByIdAndUpdate(transaction.relatedEntity.id, {
          paymentStatus: 'completed'
        })
      } else if (transaction.type === 'investment' || transaction.type === 'sponsorship') {
        await Investment.findByIdAndUpdate(transaction.relatedEntity.id, {
          status: 'completed'
        })
      }
      
      return transaction
    } catch (error) {
      console.error('Error processing successful payment:', error)
      throw error
    }
  }
  
  // Release escrow funds
  static async releaseEscrow(transactionId: string, adminUserId?: string) {
    await connectDB()
    
    try {
      const transaction = await Transaction.findById(transactionId)
      if (!transaction) {
        throw new Error('Transaction not found')
      }
      
      if (transaction.escrowStatus !== 'held') {
        throw new Error('Funds are not in escrow')
      }
      
      // Capture payment in Stripe
      if (transaction.stripePaymentIntentId) {
        await capturePayment(transaction.stripePaymentIntentId)
      }
      
      // Update transaction
      transaction.escrowStatus = 'released'
      transaction.status = 'completed'
      transaction.completedAt = new Date()
      transaction.metadata = {
        ...transaction.metadata,
        releasedBy: adminUserId || 'system',
        releasedAt: new Date().toISOString()
      }
      
      await transaction.save()
      
      return transaction
    } catch (error) {
      console.error('Error releasing escrow:', error)
      throw error
    }
  }
  
  // Process refund
  static async processRefund(
    transactionId: string,
    amount?: number,
    reason?: string,
    adminUserId?: string
  ) {
    await connectDB()
    
    try {
      const transaction = await Transaction.findById(transactionId)
      if (!transaction) {
        throw new Error('Transaction not found')
      }
      
      if (transaction.status === 'refunded') {
        throw new Error('Transaction already refunded')
      }
      
      // Create refund in Stripe
      let stripeRefund
      if (transaction.stripePaymentIntentId) {
        stripeRefund = await createRefund(
          transaction.stripePaymentIntentId,
          amount ? toCents(amount) : undefined,
          'requested_by_customer'
        )
      }
      
      // Create refund transaction record
      const refundTransaction = new Transaction({
        type: 'refund',
        status: 'completed',
        amount: -(amount || transaction.amount),
        currency: transaction.currency,
        fees: {
          platform: 0,
          payment: 0,
          total: 0
        },
        user: transaction.user,
        relatedEntity: transaction.relatedEntity,
        paymentMethod: transaction.paymentMethod,
        stripeRefundId: stripeRefund?.id,
        description: `退款 - ${transaction.description}`,
        metadata: {
          originalTransactionId: transaction._id.toString(),
          refundReason: reason || 'User requested',
          processedBy: adminUserId || 'system'
        },
        completedAt: new Date()
      })
      
      await refundTransaction.save()
      
      // Update original transaction
      transaction.status = 'refunded'
      transaction.refundedAt = new Date()
      transaction.metadata = {
        ...transaction.metadata,
        refundTransactionId: refundTransaction._id.toString(),
        refundReason: reason || 'User requested',
        refundedBy: adminUserId || 'system'
      }
      
      await transaction.save()
      
      // Update related entities
      if (transaction.type === 'auction_payment') {
        await Auction.findByIdAndUpdate(transaction.relatedEntity.id, {
          paymentStatus: 'failed'
        })
      } else if (transaction.type === 'investment' || transaction.type === 'sponsorship') {
        await Investment.findByIdAndUpdate(transaction.relatedEntity.id, {
          status: 'refunded'
        })
      }
      
      return {
        originalTransaction: transaction,
        refundTransaction,
        stripeRefund
      }
    } catch (error) {
      console.error('Error processing refund:', error)
      throw error
    }
  }
  
  // Create dispute
  static async createDispute(
    transactionId: string,
    initiatorId: string,
    type: string,
    title: string,
    description: string,
    evidence: any[] = []
  ) {
    await connectDB()
    
    try {
      const transaction = await Transaction.findById(transactionId).populate('user')
      if (!transaction) {
        throw new Error('Transaction not found')
      }
      
      // Determine respondent based on transaction type
      let respondentId
      if (transaction.type === 'auction_payment') {
        const auction = await Auction.findById(transaction.relatedEntity.id)
        respondentId = auction?.creator
      } else {
        // For investments, the respondent would be the app creator
        // This would need to be determined based on your business logic
        respondentId = transaction.user._id
      }
      
      const dispute = new Dispute({
        transaction: new ObjectId(transactionId),
        initiator: new ObjectId(initiatorId),
        respondent: respondentId,
        type,
        title,
        description,
        evidence: evidence.map(e => ({
          ...e,
          uploadedBy: new ObjectId(initiatorId),
          uploadedAt: new Date()
        })),
        status: 'open',
        priority: 'medium'
      })
      
      await dispute.save()
      
      // Update transaction
      transaction.disputeId = dispute._id
      transaction.disputeStatus = 'open'
      transaction.escrowStatus = 'disputed'
      
      await transaction.save()
      
      return dispute
    } catch (error) {
      console.error('Error creating dispute:', error)
      throw error
    }
  }
  
  // Get transaction history for user
  static async getTransactionHistory(
    userId: string,
    page: number = 1,
    limit: number = 20,
    filters: any = {}
  ) {
    await connectDB()
    
    try {
      const skip = (page - 1) * limit
      
      // Build query
      const query: any = { user: new ObjectId(userId) }
      
      if (filters.type) {
        query.type = filters.type
      }
      
      if (filters.status) {
        query.status = filters.status
      }
      
      if (filters.dateRange) {
        const now = new Date()
        let startDate
        
        switch (filters.dateRange) {
          case '7d':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            break
          case '30d':
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
            break
          case '90d':
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
            break
          case '1y':
            startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
            break
        }
        
        if (startDate) {
          query.createdAt = { $gte: startDate }
        }
      }
      
      // Get transactions with pagination
      const transactions = await Transaction.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('relatedEntity.id')
        .lean()
      
      const totalCount = await Transaction.countDocuments(query)
      const totalPages = Math.ceil(totalCount / limit)
      
      return {
        transactions,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: totalCount,
          itemsPerPage: limit
        }
      }
    } catch (error) {
      console.error('Error getting transaction history:', error)
      throw error
    }
  }
}