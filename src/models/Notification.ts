import mongoose, { Schema, Document } from 'mongoose'
import { ObjectId } from 'mongodb'

export interface NotificationDocument extends Document {
  user: ObjectId
  type: 'auction_outbid' | 'auction_won' | 'auction_ended' | 'watchlist_auction' | 'payment_success' | 'payment_failed' | 'system' | 'message'
  title: string
  message: string
  isRead: boolean
  priority: 'low' | 'medium' | 'high'
  actionUrl?: string
  actionLabel?: string
  relatedItem?: {
    _id: ObjectId
    title: string
    type: 'auction' | 'app' | 'user'
    image?: string
  }
  readAt?: Date
  createdAt: Date
  updatedAt: Date
}

const NotificationSchema = new Schema<NotificationDocument>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['auction_outbid', 'auction_won', 'auction_ended', 'watchlist_auction', 'payment_success', 'payment_failed', 'system', 'message'],
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  message: {
    type: String,
    required: true,
    maxlength: 1000
  },
  isRead: {
    type: Boolean,
    default: false,
    index: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  actionUrl: {
    type: String,
    validate: {
      validator: function(v: string) {
        return !v || /^\//.test(v) || /^https?:\/\//.test(v)
      },
      message: 'Action URL must be a valid path or URL'
    }
  },
  actionLabel: {
    type: String,
    maxlength: 50
  },
  relatedItem: {
    _id: {
      type: Schema.Types.ObjectId,
      required: false
    },
    title: {
      type: String,
      maxlength: 200
    },
    type: {
      type: String,
      enum: ['auction', 'app', 'user']
    },
    image: String
  },
  readAt: {
    type: Date
  }
}, {
  timestamps: true
})

// Indexes
NotificationSchema.index({ user: 1, createdAt: -1 })
NotificationSchema.index({ user: 1, isRead: 1 })
NotificationSchema.index({ user: 1, type: 1 })
NotificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 }) // Auto-delete after 90 days

export default mongoose.models.Notification || mongoose.model<NotificationDocument>('Notification', NotificationSchema)