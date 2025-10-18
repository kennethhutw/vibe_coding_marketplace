import mongoose, { Document, Schema } from 'mongoose';

export interface IFundingCampaign extends Document {
  _id: string;
  app: mongoose.Types.ObjectId;
  creator: mongoose.Types.ObjectId;
  title: string;
  description: string;
  fundingGoal: number;
  currentFunding: number;
  currency: string;
  deadline: Date;
  status: 'draft' | 'active' | 'funded' | 'expired' | 'cancelled';
  category: string;
  rewards: {
    tier: string;
    title: string;
    description: string;
    minimumAmount: number;
    estimatedDelivery?: Date;
    maxBackers?: number;
    currentBackers: number;
  }[];
  updates: {
    title: string;
    content: string;
    createdAt: Date;
  }[];
  media: {
    images: string[];
    videos?: string[];
    documents?: string[];
  };
  backers: mongoose.Types.ObjectId[];
  totalBackers: number;
  createdAt: Date;
  updatedAt: Date;
}

const FundingCampaignSchema = new Schema<IFundingCampaign>({
  app: {
    type: Schema.Types.ObjectId,
    ref: 'App',
    required: true,
    index: true
  },
  creator: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  fundingGoal: {
    type: Number,
    required: true,
    min: 100
  },
  currentFunding: {
    type: Number,
    default: 0,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD',
    required: true
  },
  deadline: {
    type: Date,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'funded', 'expired', 'cancelled'],
    default: 'draft',
    index: true
  },
  category: {
    type: String,
    required: true,
    index: true
  },
  rewards: [{
    tier: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    minimumAmount: {
      type: Number,
      required: true,
      min: 1
    },
    estimatedDelivery: {
      type: Date
    },
    maxBackers: {
      type: Number,
      min: 1
    },
    currentBackers: {
      type: Number,
      default: 0,
      min: 0
    }
  }],
  updates: [{
    title: {
      type: String,
      required: true
    },
    content: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  media: {
    images: [{
      type: String
    }],
    videos: [{
      type: String
    }],
    documents: [{
      type: String
    }]
  },
  backers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  totalBackers: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Indexes for performance
FundingCampaignSchema.index({ status: 1, deadline: 1 });
FundingCampaignSchema.index({ category: 1, status: 1 });
FundingCampaignSchema.index({ currentFunding: -1 });
FundingCampaignSchema.index({ createdAt: -1 });

// Virtual for funding progress percentage
FundingCampaignSchema.virtual('fundingProgress').get(function() {
  return Math.min((this.currentFunding / this.fundingGoal) * 100, 100);
});

// Virtual for days remaining
FundingCampaignSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const deadline = new Date(this.deadline);
  const diffTime = deadline.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
});

// Method to check if campaign is active and not expired
FundingCampaignSchema.methods.isActive = function() {
  const now = new Date();
  return this.status === 'active' && new Date(this.deadline) > now;
};

// Method to check if funding goal is reached
FundingCampaignSchema.methods.isFunded = function() {
  return this.currentFunding >= this.fundingGoal;
};

// Static method to get trending campaigns
FundingCampaignSchema.statics.getTrending = async function(limit = 10) {
  return this.find({
    status: 'active',
    deadline: { $gt: new Date() }
  })
  .populate('app', 'title description media')
  .populate('creator', 'username displayName avatar')
  .sort({ currentFunding: -1, totalBackers: -1 })
  .limit(limit);
};

// Pre-save middleware to update status based on funding and deadline
FundingCampaignSchema.pre('save', function(next) {
  const now = new Date();
  
  if (this.currentFunding >= this.fundingGoal && this.status === 'active') {
    this.status = 'funded';
  } else if (new Date(this.deadline) <= now && this.status === 'active') {
    this.status = 'expired';
  }
  
  next();
});

export default mongoose.models.FundingCampaign || mongoose.model<IFundingCampaign>('FundingCampaign', FundingCampaignSchema);