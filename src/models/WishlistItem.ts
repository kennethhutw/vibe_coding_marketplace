import mongoose, { Schema, Document } from 'mongoose'
import { WishlistItem as WishlistItemType } from '@/types'

export interface WishlistItemDocument extends Omit<WishlistItemType, '_id'>, Document {}

const ProposalSchema = new Schema({
  creator: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  proposal: {
    type: String,
    required: true,
    trim: true,
    minlength: 50,
    maxlength: 2000
  },
  estimatedTime: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: true })

const WishlistItemSchema = new Schema<WishlistItemDocument>({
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
  requester: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  budget: {
    min: {
      type: Number,
      min: 0
    },
    max: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true
    }
  },
  deadline: {
    type: Date
  },
  requirements: [{
    type: String,
    required: true,
    trim: true
  }],
  proposals: [ProposalSchema],
  votes: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['open', 'in_progress', 'completed', 'cancelled'],
    default: 'open'
  },
  selectedProposal: {
    type: Schema.Types.ObjectId
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
WishlistItemSchema.index({ requester: 1 })
WishlistItemSchema.index({ category: 1 })
WishlistItemSchema.index({ status: 1 })
WishlistItemSchema.index({ createdAt: -1 })
WishlistItemSchema.index({ 'budget.min': 1, 'budget.max': 1 })

// Virtual for vote count
WishlistItemSchema.virtual('voteCount').get(function() {
  return this.votes ? this.votes.length : 0
})

// Virtual for proposal count
WishlistItemSchema.virtual('proposalCount').get(function() {
  return this.proposals ? this.proposals.length : 0
})

export default mongoose.models.WishlistItem || mongoose.model<WishlistItemDocument>('WishlistItem', WishlistItemSchema)