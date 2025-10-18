import { z } from 'zod'

// User validation schemas
export const UserRegistrationSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be less than 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  displayName: z.string()
    .min(1, 'Display name is required')
    .max(100, 'Display name must be less than 100 characters'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number')
})

export const UserLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
})

export const UserProfileUpdateSchema = z.object({
  displayName: z.string()
    .min(1, 'Display name is required')
    .max(100, 'Display name must be less than 100 characters')
    .optional(),
  bio: z.string()
    .max(500, 'Bio must be less than 500 characters')
    .optional(),
  website: z.string()
    .url('Invalid website URL')
    .optional()
    .or(z.literal('')),
  socialLinks: z.object({
    github: z.string().optional(),
    twitter: z.string().optional(),
    linkedin: z.string().optional()
  }).optional(),
  skills: z.array(z.string()).max(20, 'Maximum 20 skills allowed').optional(),
  location: z.string().max(100, 'Location must be less than 100 characters').optional()
})

// App validation schemas
// Draft app schema - minimal requirements
export const AppDraftSchema = z.object({
  title: z.string()
    .min(1, 'App name is required')
    .max(100, 'Title must be less than 100 characters'),
  description: z.string().optional(),
  longDescription: z.string().optional(),
  media: z.object({
    logo: z.string().url().optional(),
    screenshots: z.array(z.string().url()).default([]),
    videos: z.array(z.string().url()).default([]),
    banner: z.string().url().optional()
  }).optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).default([]),
  techStack: z.object({
    frontend: z.array(z.string()).default([]),
    backend: z.array(z.string()).default([]),
    database: z.array(z.string()).default([]),
    deployment: z.array(z.string()).default([])
  }).default({}),
  pricing: z.object({
    type: z.enum(['free', 'paid', 'freemium']).default('free'),
    price: z.number().min(0).default(0),
    currency: z.string().default('USD')
  }).default({}),
  features: z.array(z.string()).default([]),
  requirements: z.object({
    system: z.array(z.string()).default([]),
    dependencies: z.array(z.string()).default([])
  }).default({}),
  isAuctionable: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft')
})

// Full app schema for publishing
export const AppCreateSchema = z.object({
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be less than 100 characters'),
  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description must be less than 500 characters'),
  longDescription: z.string()
    .min(15, 'Long description must be at least 15 characters')
    .max(5000, 'Long description must be less than 5000 characters'),
  media: z.object({
    logo: z.string().url('Logo must be a valid URL'),
    screenshots: z.array(z.string().url()).default([]),
    videos: z.array(z.string().url()).default([]),
    banner: z.string().url().optional()
  }),
  category: z.string().min(1, 'Category is required'),
  tags: z.array(z.string()).max(10, 'Maximum 10 tags allowed'),
  techStack: z.object({
    frontend: z.array(z.string()).optional(),
    backend: z.array(z.string()).optional(),
    database: z.array(z.string()).optional(),
    deployment: z.array(z.string()).optional()
  }).optional(),
  pricing: z.object({
    type: z.enum(['free', 'paid', 'freemium']),
    price: z.number().min(0).optional(),
    currency: z.string().default('USD')
  }),
  features: z.array(z.string()).min(1, 'At least one feature is required'),
  requirements: z.object({
    system: z.array(z.string()).optional(),
    dependencies: z.array(z.string()).optional()
  }).optional(),
  isAuctionable: z.boolean().default(false)
})

export const AppUpdateSchema = AppCreateSchema.partial()

// Auction validation schemas
export const AuctionCreateSchema = z.object({
  appId: z.string().min(1, 'App ID is required'),
  title: z.string()
    .min(5, 'Title must be at least 5 characters')
    .max(100, 'Title must be less than 100 characters'),
  description: z.string()
    .min(20, 'Description must be at least 20 characters')
    .max(1000, 'Description must be less than 1000 characters'),
  startingPrice: z.number().min(1, 'Starting price must be at least $1'),
  reservePrice: z.number().min(1).optional(),
  duration: z.number()
    .min(1, 'Duration must be at least 1 day')
    .max(30, 'Duration cannot exceed 30 days')
}).refine(data => {
  if (data.reservePrice && data.reservePrice < data.startingPrice) {
    return false
  }
  return true
}, {
  message: 'Reserve price must be greater than or equal to starting price',
  path: ['reservePrice']
})

export const BidCreateSchema = z.object({
  auctionId: z.string().min(1, 'Auction ID is required'),
  amount: z.number().min(1, 'Bid amount must be at least $1')
})

// Review validation schemas
export const ReviewCreateSchema = z.object({
  appId: z.string().min(1, 'App ID is required'),
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  title: z.string()
    .min(5, 'Title must be at least 5 characters')
    .max(100, 'Title must be less than 100 characters'),
  content: z.string()
    .min(10, 'Content must be at least 10 characters')
    .max(1000, 'Content must be less than 1000 characters'),
  pros: z.array(z.string()).max(5, 'Maximum 5 pros allowed').optional(),
  cons: z.array(z.string()).max(5, 'Maximum 5 cons allowed').optional()
})

// Investment validation schemas
export const InvestmentCreateSchema = z.object({
  appId: z.string().min(1, 'App ID is required'),
  type: z.enum(['sponsorship', 'investment']),
  amount: z.number().min(1, 'Amount must be at least $1'),
  currency: z.string().default('USD'),
  message: z.string().max(500, 'Message must be less than 500 characters').optional(),
  isAnonymous: z.boolean().default(false)
})

// Wishlist validation schemas
export const WishlistCreateSchema = z.object({
  title: z.string()
    .min(5, 'Title must be at least 5 characters')
    .max(100, 'Title must be less than 100 characters'),
  description: z.string()
    .min(20, 'Description must be at least 20 characters')
    .max(1000, 'Description must be less than 1000 characters'),
  category: z.string().min(1, 'Category is required'),
  budget: z.object({
    min: z.number().min(0),
    max: z.number().min(0),
    currency: z.string().default('USD')
  }).optional().refine(data => {
    if (data && data.max < data.min) {
      return false
    }
    return true
  }, {
    message: 'Maximum budget must be greater than minimum budget'
  }),
  deadline: z.string().datetime().optional(),
  requirements: z.array(z.string()).min(1, 'At least one requirement is needed')
})

// Alias for backward compatibility
export const WishlistItemSchema = WishlistCreateSchema

export const ProposalCreateSchema = z.object({
  wishlistId: z.string().min(1, 'Wishlist ID is required'),
  proposal: z.string()
    .min(50, 'Proposal must be at least 50 characters')
    .max(2000, 'Proposal must be less than 2000 characters'),
  estimatedTime: z.string().min(1, 'Estimated time is required'),
  price: z.number().min(1, 'Price must be at least $1')
})

// Query validation schemas
export const PaginationSchema = z.object({
  page: z.string().transform(val => parseInt(val) || 1),
  limit: z.string().transform(val => Math.min(parseInt(val) || 10, 50))
})

export const AppFilterSchema = z.object({
  category: z.string().optional(),
  tags: z.string().transform(val => val ? val.split(',') : []).optional(),
  pricingTypes: z.string().transform(val => val ? val.split(',') : []).optional(),
  minPrice: z.string().transform(val => val ? parseFloat(val) : undefined).optional(),
  maxPrice: z.string().transform(val => val ? parseFloat(val) : undefined).optional(),
  rating: z.string().transform(val => val ? parseFloat(val) : undefined).optional(),
  sortBy: z.enum(['newest', 'popular', 'rating', 'price']).optional(),
  search: z.string().optional()
})

// Additional validation schemas
export const AppStatsUpdateSchema = z.object({
  downloads: z.number().min(0).optional(),
  views: z.number().min(0).optional(),
  favorites: z.number().min(0).optional()
})

export const ReviewHelpfulSchema = z.object({
  reviewId: z.string().min(1, 'Review ID is required'),
  helpful: z.boolean()
})

export const AppPublishSchema = z.object({
  appId: z.string().min(1, 'App ID is required')
})

// Search and filter schemas
export const AdvancedSearchSchema = z.object({
  q: z.string().min(1, 'Search query is required'),
  category: z.string().optional(),
  tags: z.string().optional(),
  minRating: z.string().transform(val => val ? parseFloat(val) : undefined).optional(),
  sortBy: z.enum(['relevance', 'popular', 'rating', 'newest']).optional(),
  page: z.string().transform(val => parseInt(val) || 1),
  limit: z.string().transform(val => Math.min(parseInt(val) || 10, 50))
})

// Validation helper functions
export function validateSchema<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data)
  
  if (!result.success) {
    const errors = result.error.errors.map(err => `${err.path.join('.')}: ${err.message}`)
    throw new Error(`Validation failed: ${errors.join(', ')}`)
  }
  
  return result.data
}

export function validatePartialSchema<T>(schema: z.ZodObject<any>, data: unknown): Partial<T> {
  const partialSchema = schema.partial()
  return validateSchema(partialSchema, data)
}

// Sanitization helpers
export function sanitizeString(str: string): string {
  return str.trim().replace(/\s+/g, ' ')
}

export function sanitizeArray(arr: string[]): string[] {
  return arr
    .filter(item => item && typeof item === 'string')
    .map(item => sanitizeString(item))
    .filter(item => item.length > 0)
}