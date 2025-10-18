import mongoose, { Schema, Document } from 'mongoose'
import { AdminActivity as AdminActivityType } from '@/types'

export interface AdminActivityDocument extends Omit<AdminActivityType, '_id'>, Document {}

const AdminActivitySchema = new Schema<AdminActivityDocument>({
  admin: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    enum: ['approve_app', 'reject_app', 'suspend_user', 'resolve_dispute', 'update_settings', 'moderate_content'],
    required: true
  },
  entityType: {
    type: String,
    enum: ['app', 'auction', 'user', 'dispute', 'settings', 'review'],
    required: true
  },
  entityId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  details: {
    previousValue: Schema.Types.Mixed,
    newValue: Schema.Types.Mixed,
    reason: {
      type: String,
      trim: true,
      maxlength: 500
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000
    }
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
AdminActivitySchema.index({ admin: 1, createdAt: -1 })
AdminActivitySchema.index({ action: 1, createdAt: -1 })
AdminActivitySchema.index({ entityType: 1, entityId: 1 })
AdminActivitySchema.index({ createdAt: -1 })

export default mongoose.models.AdminActivity || 
  mongoose.model<AdminActivityDocument>('AdminActivity', AdminActivitySchema)