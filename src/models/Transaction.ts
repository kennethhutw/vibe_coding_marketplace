import mongoose, { Schema, Document } from 'mongoose'

export interface TransactionDocument extends Document {
  _id: string
  type: 'auction_payment' | 'investment' | 'sponsorship' | 'refund' | 'dispute_resolution'
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded'
  amount: number
  currency: string
  fees: {
    platform: number
    payment: number
    total: number
  }
  
  // Related entities
  user: mongoose.Types.ObjectId
  relatedEntity: {
    type: 'auction' | 'app' | 'investment'
    id: mongoose.Types.ObjectId
  }
  
  // Payment details
  paymentMethod: {
    type: 'card' | 'bank_transfer' | 'wallet'
    last4?: string
    brand?: string
    country?: string
  }
  
  // Stripe integration
  stripePaymentIntentId?: string
  stripeChargeId?: string
  stripeRefundId?: string
  
  // Escrow and security
  escrowStatus?: 'held' | 'released' | 'disputed'
  escrowReleaseDate?: Date
  
  // Receipt and documentation
  receiptUrl?: string
  invoiceNumber: string
  description: string
  metadata?: Record<string, any>
  
  // Dispute handling
  disputeId?: mongoose.Types.ObjectId
  disputeStatus?: 'none' | 'open' | 'resolved' | 'escalated'
  
  // Timestamps
  processedAt?: Date
  completedAt?: Date
  refundedAt?: Date
  
  createdAt: Date
  updatedAt: Date
}

const TransactionSchema = new Schema<TransactionDocument>({
  type: {
    type: String,
    enum: ['auction_payment', 'investment', 'sponsorship', 'refund', 'dispute_resolution'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded'],
    default: 'pending',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD',
    uppercase: true,
    required: true
  },
  fees: {
    platform: {
      type: Number,
      default: 0,
      min: 0
    },
    payment: {
      type: Number,
      default: 0,
      min: 0
    },
    total: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  
  // Related entities
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  relatedEntity: {
    type: {
      type: String,
      enum: ['auction', 'app', 'investment'],
      required: true
    },
    id: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: function(this: TransactionDocument) {
        if (this.relatedEntity.type === 'auction') return 'Auction'
        if (this.relatedEntity.type === 'app') return 'App'
        if (this.relatedEntity.type === 'investment') return 'Investment'
        return 'App'
      }
    }
  },
  
  // Payment details
  paymentMethod: {
    type: {
      type: String,
      enum: ['card', 'bank_transfer', 'wallet'],
      required: true
    },
    last4: String,
    brand: String,
    country: String
  },
  
  // Stripe integration
  stripePaymentIntentId: String,
  stripeChargeId: String,
  stripeRefundId: String,
  
  // Escrow and security
  escrowStatus: {
    type: String,
    enum: ['held', 'released', 'disputed']
  },
  escrowReleaseDate: Date,
  
  // Receipt and documentation
  receiptUrl: String,
  invoiceNumber: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: {}
  },
  
  // Dispute handling
  disputeId: {
    type: Schema.Types.ObjectId,
    ref: 'Dispute'
  },
  disputeStatus: {
    type: String,
    enum: ['none', 'open', 'resolved', 'escalated'],
    default: 'none'
  },
  
  // Timestamps
  processedAt: Date,
  completedAt: Date,
  refundedAt: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes for performance
TransactionSchema.index({ user: 1, createdAt: -1 })
TransactionSchema.index({ type: 1, status: 1 })
TransactionSchema.index({ stripePaymentIntentId: 1 })
TransactionSchema.index({ invoiceNumber: 1 }, { unique: true })
TransactionSchema.index({ 'relatedEntity.type': 1, 'relatedEntity.id': 1 })
TransactionSchema.index({ escrowStatus: 1, escrowReleaseDate: 1 })
TransactionSchema.index({ disputeStatus: 1 })

// Pre-save middleware to generate invoice number
TransactionSchema.pre('save', function(next) {
  if (!this.invoiceNumber) {
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substr(2, 5)
    this.invoiceNumber = `INV-${timestamp}-${random}`.toUpperCase()
  }
  
  // Calculate total fees
  this.fees.total = this.fees.platform + this.fees.payment
  
  next()
})

// Virtual for net amount (amount - fees)
TransactionSchema.virtual('netAmount').get(function() {
  return this.amount - this.fees.total
})

// Virtual for formatted amount
TransactionSchema.virtual('formattedAmount').get(function() {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: this.currency
  }).format(this.amount)
})

export default mongoose.models.Transaction || mongoose.model<TransactionDocument>('Transaction', TransactionSchema)