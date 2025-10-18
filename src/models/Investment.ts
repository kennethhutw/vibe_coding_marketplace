import mongoose, { Document, Schema } from 'mongoose';

export interface IInvestment extends Document {
  _id: string;
  app: mongoose.Types.ObjectId;
  investor: mongoose.Types.ObjectId;
  type: 'sponsorship' | 'investment';
  amount: number;
  currency: string;
  message?: string;
  isAnonymous: boolean;
  status: 'pending' | 'completed' | 'refunded' | 'failed';
  paymentIntentId?: string;
  stripeSessionId?: string;
  fundingGoal?: number;
  currentFunding?: number;
  deadline?: Date;
  rewards?: {
    tier: string;
    description: string;
    minimumAmount: number;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const InvestmentSchema = new Schema<IInvestment>({
  app: {
    type: Schema.Types.ObjectId,
    ref: 'App',
    required: true,
    index: true
  },
  investor: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['sponsorship', 'investment'],
    required: true,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  currency: {
    type: String,
    default: 'USD',
    required: true
  },
  message: {
    type: String,
    maxlength: 500
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'refunded', 'failed'],
    default: 'pending',
    index: true
  },
  paymentIntentId: {
    type: String,
    sparse: true
  },
  stripeSessionId: {
    type: String,
    sparse: true
  },
  fundingGoal: {
    type: Number,
    min: 0
  },
  currentFunding: {
    type: Number,
    default: 0,
    min: 0
  },
  deadline: {
    type: Date
  },
  rewards: [{
    tier: {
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
    }
  }]
}, {
  timestamps: true
});

// Indexes for performance
InvestmentSchema.index({ app: 1, type: 1 });
InvestmentSchema.index({ investor: 1, status: 1 });
InvestmentSchema.index({ createdAt: -1 });
InvestmentSchema.index({ amount: -1 });

// Virtual for funding progress percentage
InvestmentSchema.virtual('fundingProgress').get(function() {
  if (!this.fundingGoal || this.fundingGoal === 0) return 0;
  return Math.min((this.currentFunding || 0) / this.fundingGoal * 100, 100);
});

// Static method to get investment stats for an app
InvestmentSchema.statics.getAppInvestmentStats = async function(appId: string) {
  const stats = await this.aggregate([
    { $match: { app: new mongoose.Types.ObjectId(appId), status: 'completed' } },
    {
      $group: {
        _id: '$type',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
        averageAmount: { $avg: '$amount' }
      }
    }
  ]);
  
  return stats.reduce((acc, stat) => {
    acc[stat._id] = {
      totalAmount: stat.totalAmount,
      count: stat.count,
      averageAmount: stat.averageAmount
    };
    return acc;
  }, {});
};

// Method to check if funding goal is reached
InvestmentSchema.methods.isFundingGoalReached = function() {
  if (!this.fundingGoal) return false;
  return (this.currentFunding || 0) >= this.fundingGoal;
};

export default mongoose.models.Investment || mongoose.model<IInvestment>('Investment', InvestmentSchema);