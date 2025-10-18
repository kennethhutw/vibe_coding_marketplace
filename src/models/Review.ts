import mongoose, { Schema, Document } from 'mongoose'
import { Review as ReviewType } from '@/types'

export interface ReviewDocument extends Omit<ReviewType, '_id'>, Document {}

const ReviewSchema = new Schema<ReviewDocument>({
  app: {
    type: Schema.Types.ObjectId,
    ref: 'App',
    required: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 100
  },
  content: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 1000
  },
  pros: [{
    type: String,
    trim: true,
    maxlength: 100
  }],
  cons: [{
    type: String,
    trim: true,
    maxlength: 100
  }],
  helpful: {
    type: Number,
    default: 0,
    min: 0
  },
  reported: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['published', 'hidden', 'pending'],
    default: 'published'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
ReviewSchema.index({ app: 1 })
ReviewSchema.index({ user: 1 })
ReviewSchema.index({ rating: -1 })
ReviewSchema.index({ createdAt: -1 })
ReviewSchema.index({ status: 1 })

// Compound index for unique user-app reviews
ReviewSchema.index({ app: 1, user: 1 }, { unique: true })

export default mongoose.models.Review || mongoose.model<ReviewDocument>('Review', ReviewSchema)