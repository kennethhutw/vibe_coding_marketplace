import mongoose, { Schema, Document } from 'mongoose'
import { Auction as AuctionType } from '@/types'

export interface AuctionDocument extends Omit<AuctionType, '_id'>, Document {}

const BidSchema = new Schema({
  bidder: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { _id: false })

const AuctionSchema = new Schema<AuctionDocument>({
  app: {
    type: Schema.Types.ObjectId,
    ref: 'App',
    required: true
  },
  creator: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 20,
    maxlength: 1000
  },
  startingPrice: {
    type: Number,
    required: true,
    min: 1
  },
  reservePrice: {
    type: Number,
    min: 1,
    validate: {
      validator: function(this: AuctionDocument, v: number) {
        return !v || v >= this.startingPrice
      },
      message: 'Reserve price must be greater than or equal to starting price'
    }
  },
  currentBid: {
    type: Number,
    default: 0,
    min: 0
  },
  bidCount: {
    type: Number,
    default: 0,
    min: 0
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true,
    validate: {
      validator: function(this: AuctionDocument, v: Date) {
        return v > this.startTime
      },
      message: 'End time must be after start time'
    }
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'ended', 'cancelled'],
    default: 'pending'
  },
  bids: [BidSchema],
  winner: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed']
  },
  transferStatus: {
    type: String,
    enum: ['pending', 'completed']
  },
  paymentMethod: {
    type: {
      type: String,
      enum: ['card', 'bank_transfer', 'wallet']
    },
    last4: String,
    brand: String,
    country: String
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
  receiptUrl: String,
  paymentCompletedAt: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
AuctionSchema.index({ app: 1 })
AuctionSchema.index({ creator: 1 })
AuctionSchema.index({ status: 1 })
AuctionSchema.index({ endTime: 1 })
AuctionSchema.index({ currentBid: -1 })
AuctionSchema.index({ startTime: 1, endTime: 1 })

// Virtual for time remaining
AuctionSchema.virtual('timeRemaining').get(function() {
  const now = new Date()
  const remaining = this.endTime.getTime() - now.getTime()
  return Math.max(0, remaining)
})

// Virtual for is active
AuctionSchema.virtual('isActive').get(function() {
  const now = new Date()
  return this.status === 'active' && now >= this.startTime && now < this.endTime
})

// Pre-save middleware to update current bid
AuctionSchema.pre('save', function(next) {
  if (this.bids && this.bids.length > 0) {
    const highestBid = Math.max(...this.bids.map(bid => bid.amount))
    this.currentBid = highestBid
    this.bidCount = this.bids.length
  }
  next()
})

export default mongoose.models.Auction || mongoose.model<AuctionDocument>('Auction', AuctionSchema)