import mongoose, { Schema, Document } from 'mongoose'

export interface DisputeDocument extends Document {
  _id: string
  transaction: mongoose.Types.ObjectId
  initiator: mongoose.Types.ObjectId
  respondent: mongoose.Types.ObjectId
  
  type: 'payment_issue' | 'delivery_issue' | 'quality_issue' | 'fraud' | 'other'
  status: 'open' | 'investigating' | 'resolved' | 'escalated' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  
  title: string
  description: string
  evidence: {
    type: 'text' | 'image' | 'document' | 'link'
    content: string
    uploadedAt: Date
    uploadedBy: mongoose.Types.ObjectId
  }[]
  
  resolution: {
    type: 'refund' | 'partial_refund' | 'no_action' | 'mediation' | 'escalation'
    amount?: number
    reason: string
    resolvedBy: mongoose.Types.ObjectId
    resolvedAt: Date
  }
  
  messages: {
    sender: mongoose.Types.ObjectId
    message: string
    timestamp: Date
    isInternal: boolean
  }[]
  
  assignedTo?: mongoose.Types.ObjectId
  escalatedTo?: mongoose.Types.ObjectId
  
  createdAt: Date
  updatedAt: Date
}

const DisputeSchema = new Schema<DisputeDocument>({
  transaction: {
    type: Schema.Types.ObjectId,
    ref: 'Transaction',
    required: true
  },
  initiator: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  respondent: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  type: {
    type: String,
    enum: ['payment_issue', 'delivery_issue', 'quality_issue', 'fraud', 'other'],
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'investigating', 'resolved', 'escalated', 'closed'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  
  evidence: [{
    type: {
      type: String,
      enum: ['text', 'image', 'document', 'link'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  }],
  
  resolution: {
    type: {
      type: String,
      enum: ['refund', 'partial_refund', 'no_action', 'mediation', 'escalation']
    },
    amount: Number,
    reason: String,
    resolvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: Date
  },
  
  messages: [{
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    isInternal: {
      type: Boolean,
      default: false
    }
  }],
  
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  escalatedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
DisputeSchema.index({ transaction: 1 })
DisputeSchema.index({ initiator: 1 })
DisputeSchema.index({ respondent: 1 })
DisputeSchema.index({ status: 1, priority: 1 })
DisputeSchema.index({ assignedTo: 1 })
DisputeSchema.index({ createdAt: -1 })

// Virtual for age in days
DisputeSchema.virtual('ageInDays').get(function() {
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - this.createdAt.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
})

export default mongoose.models.Dispute || mongoose.model<DisputeDocument>('Dispute', DisputeSchema)