import mongoose, { Schema, Document } from 'mongoose'
import { ContentModerationItem as ContentModerationItemType } from '@/types'

export interface ContentModerationItemDocument extends Omit<ContentModerationItemType, '_id'>, Document {}

const FlagSchema = new Schema({
  type: {
    type: String,
    enum: ['inappropriate_content', 'spam', 'copyright', 'fraud', 'other'],
    required: true
  },
  reason: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  reportedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reportedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false })

const ContentModerationItemSchema = new Schema<ContentModerationItemDocument>({
  type: {
    type: String,
    enum: ['app', 'auction', 'review', 'user_report'],
    required: true
  },
  entityId: {
    type: Schema.Types.ObjectId,
    required: true,
    refPath: 'type'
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
    maxlength: 1000
  },
  submittedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'flagged'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  moderatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  moderatedAt: {
    type: Date
  },
  rejectionReason: {
    type: String,
    trim: true,
    maxlength: 500
  },
  flags: [FlagSchema]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
ContentModerationItemSchema.index({ type: 1, status: 1 })
ContentModerationItemSchema.index({ submittedBy: 1 })
ContentModerationItemSchema.index({ moderatedBy: 1 })
ContentModerationItemSchema.index({ priority: 1, createdAt: -1 })
ContentModerationItemSchema.index({ entityId: 1, type: 1 })

// Virtual for age in hours
ContentModerationItemSchema.virtual('ageInHours').get(function() {
  const now = new Date()
  const created = this.createdAt
  return Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60))
})

export default mongoose.models.ContentModerationItem || 
  mongoose.model<ContentModerationItemDocument>('ContentModerationItem', ContentModerationItemSchema)