import { ObjectId } from 'mongodb'

// User related types
export interface User {
  _id: ObjectId
  email: string
  username: string
  displayName: string
  avatar?: string
  role: 'user' | 'creator' | 'admin'
  profile: {
    bio?: string
    website?: string
    socialLinks?: {
      github?: string
      twitter?: string
      linkedin?: string
    }
    skills?: string[]
    location?: string
  }
  stats: {
    appsCreated: number
    totalDownloads: number
    totalEarnings: number
    rating: number
    reviewCount: number
  }
  preferences: {
    notifications: {
      email: boolean
      push: boolean
      marketing: boolean
    }
    privacy: {
      showEmail: boolean
      showStats: boolean
    }
  }
  createdAt: Date
  updatedAt: Date
}

// App related types
export interface App {
  _id: ObjectId
  title: string
  description: string
  longDescription: string
  creator: ObjectId
  category: string
  tags: string[]
  techStack: {
    frontend?: string[]
    backend?: string[]
    database?: string[]
    deployment?: string[]
  }
  media: {
    screenshots: string[]
    videos?: string[]
    logo: string
    banner?: string
  }
  pricing: {
    type: 'free' | 'paid' | 'freemium'
    price?: number
    currency: string
  }
  stats: {
    downloads: number
    views: number
    rating: number
    reviewCount: number
    favorites: number
    revenue: number
  }
  features: string[]
  requirements: {
    system: string[]
    dependencies: string[]
  }
  status: 'draft' | 'published' | 'suspended'
  isAuctionable: boolean
  createdAt: Date
  updatedAt: Date
}

// Auction related types
export interface Auction {
  _id: ObjectId
  app: ObjectId
  creator: ObjectId
  title: string
  description: string
  startingPrice: number
  reservePrice?: number
  currentBid: number
  bidCount: number
  startTime: Date
  endTime: Date
  status: 'pending' | 'active' | 'ended' | 'cancelled'
  bids: {
    bidder: ObjectId
    amount: number
    timestamp: Date
  }[]
  winner?: ObjectId
  paymentStatus?: 'pending' | 'completed' | 'failed'
  transferStatus?: 'pending' | 'completed'
  createdAt: Date
  updatedAt: Date
}

// Review related types
export interface Review {
  _id: ObjectId
  app: ObjectId
  user: ObjectId
  rating: number
  title: string
  content: string
  pros?: string[]
  cons?: string[]
  helpful: number
  reported: boolean
  status: 'published' | 'hidden' | 'pending'
  createdAt: Date
  updatedAt: Date
}

// Investment related types
export interface Investment {
  _id: ObjectId
  app: ObjectId
  investor: ObjectId
  type: 'sponsorship' | 'investment'
  amount: number
  currency: string
  message?: string
  isAnonymous: boolean
  status: 'pending' | 'completed' | 'refunded'
  paymentIntentId: string
  createdAt: Date
  updatedAt: Date
}

// Wishlist related types
export interface WishlistItem {
  _id: ObjectId
  title: string
  description: string
  requester: ObjectId
  category: string
  budget?: {
    min: number
    max: number
    currency: string
  }
  deadline?: Date
  requirements: string[]
  proposals: {
    creator: ObjectId
    proposal: string
    estimatedTime: string
    price: number
    status: 'pending' | 'accepted' | 'rejected'
    submittedAt: Date
  }[]
  votes: ObjectId[]
  status: 'open' | 'in_progress' | 'completed' | 'cancelled'
  selectedProposal?: ObjectId
  createdAt: Date
  updatedAt: Date
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
}

// Filter and search types
export interface FilterState {
  category?: string
  tags?: string[]
  priceRange?: {
    min: number
    max: number
  }
  pricingTypes?: string[]
  rating?: number
  sortBy?: 'newest' | 'popular' | 'rating' | 'price'
  search?: string
  techStack?: string[]
  dateRange?: {
    start: Date
    end: Date
  }
}

// Payment and Transaction types
export interface Transaction {
  _id: ObjectId
  type: 'auction_payment' | 'investment' | 'sponsorship' | 'refund' | 'dispute_resolution'
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded'
  amount: number
  currency: string
  fees: {
    platform: number
    payment: number
    total: number
  }
  user: ObjectId
  relatedEntity: {
    type: 'auction' | 'app' | 'investment'
    id: ObjectId
  }
  paymentMethod: {
    type: 'card' | 'bank_transfer' | 'wallet'
    last4?: string
    brand?: string
    country?: string
  }
  stripePaymentIntentId?: string
  stripeChargeId?: string
  stripeRefundId?: string
  escrowStatus?: 'held' | 'released' | 'disputed'
  escrowReleaseDate?: Date
  receiptUrl?: string
  invoiceNumber: string
  description: string
  metadata?: Record<string, any>
  disputeId?: ObjectId
  disputeStatus?: 'none' | 'open' | 'resolved' | 'escalated'
  processedAt?: Date
  completedAt?: Date
  refundedAt?: Date
  createdAt: Date
  updatedAt: Date
}

export interface Dispute {
  _id: ObjectId
  transaction: ObjectId
  initiator: ObjectId
  respondent: ObjectId
  type: 'payment_issue' | 'delivery_issue' | 'quality_issue' | 'fraud' | 'other'
  status: 'open' | 'investigating' | 'resolved' | 'escalated' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  title: string
  description: string
  evidence: {
    type: 'text' | 'image' | 'document' | 'link'
    content: string
    uploadedAt: Date
    uploadedBy: ObjectId
  }[]
  resolution?: {
    type: 'refund' | 'partial_refund' | 'no_action' | 'mediation' | 'escalation'
    amount?: number
    reason: string
    resolvedBy: ObjectId
    resolvedAt: Date
  }
  messages: {
    sender: ObjectId
    message: string
    timestamp: Date
    isInternal: boolean
  }[]
  assignedTo?: ObjectId
  escalatedTo?: ObjectId
  createdAt: Date
  updatedAt: Date
}

// Payment related types
export interface PaymentIntent {
  id: string
  clientSecret: string
  amount: number
  currency: string
  status: string
}

export interface PaymentFees {
  platformFee: number
  stripeFee: number
  totalFees: number
  netAmount: number
}

export interface PaymentRequest {
  amount: number
  type: 'auction' | 'investment' | 'sponsorship'
  relatedId: string
  message?: string
  isAnonymous?: boolean
}

// Admin related types
export interface AdminStats {
  totalUsers: number
  totalApps: number
  totalAuctions: number
  totalTransactions: number
  totalRevenue: number
  pendingReviews: number
  activeDisputes: number
  newUsersToday: number
  newAppsToday: number
  completedAuctionsToday: number
}

export interface ContentModerationItem {
  _id: ObjectId
  type: 'app' | 'auction' | 'review' | 'user_report'
  entityId: ObjectId
  title: string
  description: string
  submittedBy: ObjectId
  status: 'pending' | 'approved' | 'rejected' | 'flagged'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  moderatedBy?: ObjectId
  moderatedAt?: Date
  rejectionReason?: string
  flags: {
    type: 'inappropriate_content' | 'spam' | 'copyright' | 'fraud' | 'other'
    reason: string
    reportedBy: ObjectId
    reportedAt: Date
  }[]
  createdAt: Date
  updatedAt: Date
}

export interface SystemSettings {
  _id: ObjectId
  category: 'platform' | 'payment' | 'moderation' | 'notification'
  key: string
  value: any
  description: string
  type: 'string' | 'number' | 'boolean' | 'object' | 'array'
  isPublic: boolean
  updatedBy: ObjectId
  updatedAt: Date
}

export interface AdminActivity {
  _id: ObjectId
  admin: ObjectId
  action: 'approve_app' | 'reject_app' | 'suspend_user' | 'resolve_dispute' | 'update_settings' | 'moderate_content'
  entityType: 'app' | 'auction' | 'user' | 'dispute' | 'settings' | 'review'
  entityId: ObjectId
  details: {
    previousValue?: any
    newValue?: any
    reason?: string
    notes?: string
  }
  ipAddress: string
  userAgent: string
  createdAt: Date
}

export interface UserManagement {
  user: User
  stats: {
    totalApps: number
    totalBids: number
    totalWins: number
    totalSpent: number
    totalEarned: number
    disputeCount: number
    warningCount: number
  }
  flags: {
    type: 'suspicious_activity' | 'multiple_accounts' | 'payment_issues' | 'content_violations'
    reason: string
    flaggedBy: ObjectId
    flaggedAt: Date
    resolved: boolean
  }[]
  lastActivity: Date
  accountStatus: 'active' | 'suspended' | 'banned' | 'under_review'
}

// Component prop types
export interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export interface LoadingState {
  isLoading: boolean
  error?: string
}