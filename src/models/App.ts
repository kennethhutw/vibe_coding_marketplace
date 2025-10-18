import mongoose, { Schema, Document } from 'mongoose'
import { App as AppType } from '@/types'

export interface AppDocument extends Omit<AppType, '_id'>, Document {}

const AppSchema = new Schema<AppDocument>({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 500
  },
  longDescription: {
    type: String,
    required: true,
    trim: true,
    minlength: 50,
    maxlength: 5000
  },
  creator: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  techStack: {
    frontend: [{
      type: String,
      trim: true
    }],
    backend: [{
      type: String,
      trim: true
    }],
    database: [{
      type: String,
      trim: true
    }],
    deployment: [{
      type: String,
      trim: true
    }]
  },
  media: {
    screenshots: [{
      type: String,
      required: true
    }],
    videos: [{
      type: String
    }],
    logo: {
      type: String,
      required: true
    },
    banner: String
  },
  pricing: {
    type: {
      type: String,
      enum: ['free', 'paid', 'freemium'],
      required: true
    },
    price: {
      type: Number,
      min: 0,
      validate: {
        validator: function(this: AppDocument, v: number) {
          return this.pricing.type === 'free' ? v === undefined || v === 0 : v > 0
        },
        message: 'Price must be greater than 0 for paid apps'
      }
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true
    }
  },
  stats: {
    downloads: {
      type: Number,
      default: 0,
      min: 0
    },
    views: {
      type: Number,
      default: 0,
      min: 0
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    favorites: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  features: [{
    type: String,
    trim: true,
    required: true
  }],
  requirements: {
    system: [{
      type: String,
      trim: true
    }],
    dependencies: [{
      type: String,
      trim: true
    }]
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'suspended'],
    default: 'draft'
  },
  isAuctionable: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
AppSchema.index({ creator: 1 })
AppSchema.index({ category: 1 })
AppSchema.index({ tags: 1 })
AppSchema.index({ 'stats.rating': -1 })
AppSchema.index({ 'stats.downloads': -1 })
AppSchema.index({ createdAt: -1 })
AppSchema.index({ title: 'text', description: 'text' })
AppSchema.index({ status: 1 })

// Virtual for average rating
AppSchema.virtual('averageRating').get(function() {
  return this.stats.reviewCount > 0 ? this.stats.rating : 0
})

export default mongoose.models.App || mongoose.model<AppDocument>('App', AppSchema)