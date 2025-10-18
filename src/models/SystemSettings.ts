import mongoose, { Schema, Document } from 'mongoose'
import { SystemSettings as SystemSettingsType } from '@/types'

export interface SystemSettingsDocument extends Omit<SystemSettingsType, '_id'>, Document {}

const SystemSettingsSchema = new Schema<SystemSettingsDocument>({
  category: {
    type: String,
    enum: ['platform', 'payment', 'moderation', 'notification'],
    required: true
  },
  key: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  value: {
    type: Schema.Types.Mixed,
    required: true
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  type: {
    type: String,
    enum: ['string', 'number', 'boolean', 'object', 'array'],
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
SystemSettingsSchema.index({ category: 1 })
SystemSettingsSchema.index({ key: 1 }, { unique: true })
SystemSettingsSchema.index({ isPublic: 1 })

export default mongoose.models.SystemSettings || 
  mongoose.model<SystemSettingsDocument>('SystemSettings', SystemSettingsSchema)