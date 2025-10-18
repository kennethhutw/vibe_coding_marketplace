import mongoose, { Schema, Document } from 'mongoose'
import { User as UserType } from '@/types'

export interface UserDocument extends Omit<UserType, '_id'>, Document {
  password?: string
}

const UserSchema = new Schema<UserDocument>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  displayName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  password: {
    type: String,
    select: false // Don't include password in queries by default
  },
  avatar: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ['user', 'creator', 'admin'],
    default: 'user'
  },
  profile: {
    bio: {
      type: String,
      maxlength: 500
    },
    website: {
      type: String,
      validate: {
        validator: function(v: string) {
          return !v || /^https?:\/\/.+/.test(v)
        },
        message: 'Website must be a valid URL'
      }
    },
    socialLinks: {
      github: String,
      twitter: String,
      linkedin: String
    },
    skills: [{
      type: String,
      trim: true
    }],
    location: {
      type: String,
      maxlength: 100
    }
  },
  stats: {
    appsCreated: {
      type: Number,
      default: 0,
      min: 0
    },
    totalDownloads: {
      type: Number,
      default: 0,
      min: 0
    },
    totalEarnings: {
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
    }
  },
  preferences: {
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      },
      marketing: {
        type: Boolean,
        default: false
      },
      auctionUpdates: {
        type: Boolean,
        default: true
      },
      bidOutbid: {
        type: Boolean,
        default: true
      },
      auctionWon: {
        type: Boolean,
        default: true
      },
      watchlistAlerts: {
        type: Boolean,
        default: true
      },
      priceChanges: {
        type: Boolean,
        default: false
      },
      newMessages: {
        type: Boolean,
        default: true
      },
      systemUpdates: {
        type: Boolean,
        default: true
      }
    },
    privacy: {
      showEmail: {
        type: Boolean,
        default: false
      },
      showStats: {
        type: Boolean,
        default: true
      },
      showBidHistory: {
        type: Boolean,
        default: false
      },
      showWonProjects: {
        type: Boolean,
        default: true
      },
      allowDirectMessages: {
        type: Boolean,
        default: true
      },
      profileVisibility: {
        type: String,
        enum: ['public', 'private', 'friends'],
        default: 'public'
      }
    },
    display: {
      theme: {
        type: String,
        enum: ['light', 'dark', 'system'],
        default: 'light'
      },
      language: {
        type: String,
        enum: ['zh-TW', 'en-US'],
        default: 'zh-TW'
      },
      currency: {
        type: String,
        enum: ['USD', 'TWD'],
        default: 'USD'
      },
      timezone: {
        type: String,
        default: 'Asia/Taipei'
      },
      itemsPerPage: {
        type: Number,
        default: 20,
        min: 10,
        max: 100
      },
      compactView: {
        type: Boolean,
        default: false
      }
    },
    account: {
      twoFactorEnabled: {
        type: Boolean,
        default: false
      },
      loginNotifications: {
        type: Boolean,
        default: true
      },
      sessionTimeout: {
        type: Number,
        default: 480, // 8 hours in minutes
        min: 30,
        max: 1440
      },
      autoLogout: {
        type: Boolean,
        default: true
      }
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
UserSchema.index({ email: 1 })
UserSchema.index({ username: 1 })
UserSchema.index({ role: 1 })
UserSchema.index({ 'stats.rating': -1 })

// Virtual for full name
UserSchema.virtual('fullName').get(function(this: UserDocument) {
  return this.displayName || this.username
})

export default mongoose.models.User || mongoose.model<UserDocument>('User', UserSchema)