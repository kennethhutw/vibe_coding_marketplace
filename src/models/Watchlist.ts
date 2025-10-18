import mongoose, { Schema, Document } from 'mongoose'
import { ObjectId } from 'mongodb'

export interface WatchlistDocument extends Document {
  user: ObjectId
  app: ObjectId
  addedAt: Date
  notifyOnAuction: boolean
  notifyOnPriceChange: boolean
}

const WatchlistSchema = new Schema<WatchlistDocument>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  app: {
    type: Schema.Types.ObjectId,
    ref: 'App',
    required: true
  },
  addedAt: {
    type: Date,
    default: Date.now
  },
  notifyOnAuction: {
    type: Boolean,
    default: true
  },
  notifyOnPriceChange: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
})

// Compound index to prevent duplicates
WatchlistSchema.index({ user: 1, app: 1 }, { unique: true })

// Indexes for queries
WatchlistSchema.index({ user: 1, addedAt: -1 })
WatchlistSchema.index({ app: 1 })

export default mongoose.models.Watchlist || mongoose.model<WatchlistDocument>('Watchlist', WatchlistSchema)