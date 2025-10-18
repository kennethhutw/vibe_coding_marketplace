import { describe, it, expect } from 'vitest'
import { 
  AppSchema, 
  AuctionSchema, 
  BidSchema, 
  UserSchema,
  ReviewSchema,
  InvestmentSchema,
  WishlistItemSchema
} from '@/lib/validations'

describe('Validations', () => {
  describe('AppSchema', () => {
    it('should validate correct app data', () => {
      const validApp = {
        title: 'Test App',
        description: 'This is a test app description that is long enough',
        category: 'productivity',
        tags: ['productivity', 'tools'],
        pricing: {
          type: 'free' as const,
          currency: 'USD'
        }
      }

      const result = AppSchema.safeParse(validApp)
      expect(result.success).toBe(true)
    })

    it('should reject invalid app data', () => {
      const invalidApp = {
        title: 'AB', // Too short
        description: 'Short', // Too short
        category: '', // Empty
        tags: Array(15).fill('tag'), // Too many tags
        pricing: {
          type: 'invalid' as any,
          currency: 'USD'
        }
      }

      const result = AppSchema.safeParse(invalidApp)
      expect(result.success).toBe(false)
    })

    it('should validate paid app with price', () => {
      const paidApp = {
        title: 'Paid App',
        description: 'This is a paid app with proper pricing',
        category: 'productivity',
        tags: ['paid'],
        pricing: {
          type: 'paid' as const,
          price: 29.99,
          currency: 'USD'
        }
      }

      const result = AppSchema.safeParse(paidApp)
      expect(result.success).toBe(true)
    })
  })

  describe('AuctionSchema', () => {
    it('should validate correct auction data', () => {
      const validAuction = {
        title: 'Test Auction Title',
        description: 'This is a detailed auction description that meets the minimum length requirement',
        startingPrice: 50,
        reservePrice: 100,
        duration: 7
      }

      const result = AuctionSchema.safeParse(validAuction)
      expect(result.success).toBe(true)
    })

    it('should reject invalid auction data', () => {
      const invalidAuction = {
        title: 'Bad', // Too short
        description: 'Short desc', // Too short
        startingPrice: 0, // Too low
        reservePrice: 25, // Less than starting price
        duration: 0 // Too short
      }

      const result = AuctionSchema.safeParse(invalidAuction)
      expect(result.success).toBe(false)
    })

    it('should allow auction without reserve price', () => {
      const auctionWithoutReserve = {
        title: 'No Reserve Auction',
        description: 'This auction has no reserve price set by the seller',
        startingPrice: 10,
        duration: 3
      }

      const result = AuctionSchema.safeParse(auctionWithoutReserve)
      expect(result.success).toBe(true)
    })
  })

  describe('BidSchema', () => {
    it('should validate correct bid data', () => {
      const validBid = {
        amount: 150,
        auctionId: '507f1f77bcf86cd799439011'
      }

      const result = BidSchema.safeParse(validBid)
      expect(result.success).toBe(true)
    })

    it('should reject invalid bid data', () => {
      const invalidBid = {
        amount: 0, // Too low
        auctionId: '' // Empty
      }

      const result = BidSchema.safeParse(invalidBid)
      expect(result.success).toBe(false)
    })
  })

  describe('UserSchema', () => {
    it('should validate correct user data', () => {
      const validUser = {
        email: 'test@example.com',
        username: 'testuser',
        displayName: 'Test User',
        role: 'user' as const
      }

      const result = UserSchema.safeParse(validUser)
      expect(result.success).toBe(true)
    })

    it('should reject invalid user data', () => {
      const invalidUser = {
        email: 'invalid-email',
        username: 'ab', // Too short
        displayName: '', // Empty
        role: 'invalid' as any
      }

      const result = UserSchema.safeParse(invalidUser)
      expect(result.success).toBe(false)
    })

    it('should validate creator role', () => {
      const creator = {
        email: 'creator@example.com',
        username: 'creator123',
        displayName: 'Creative Creator',
        role: 'creator' as const,
        profile: {
          bio: 'I create amazing apps',
          website: 'https://creator.com',
          skills: ['React', 'Node.js']
        }
      }

      const result = UserSchema.safeParse(creator)
      expect(result.success).toBe(true)
    })
  })

  describe('ReviewSchema', () => {
    it('should validate correct review data', () => {
      const validReview = {
        rating: 4,
        title: 'Great app!',
        content: 'This app is really useful and well-designed. I highly recommend it.',
        pros: ['Easy to use', 'Great design'],
        cons: ['Could be faster']
      }

      const result = ReviewSchema.safeParse(validReview)
      expect(result.success).toBe(true)
    })

    it('should reject invalid review data', () => {
      const invalidReview = {
        rating: 6, // Out of range
        title: '', // Empty
        content: 'Short', // Too short
        pros: [],
        cons: []
      }

      const result = ReviewSchema.safeParse(invalidReview)
      expect(result.success).toBe(false)
    })

    it('should validate rating range', () => {
      const ratings = [1, 2, 3, 4, 5]
      
      ratings.forEach(rating => {
        const review = {
          rating,
          title: 'Test Review',
          content: 'This is a test review with sufficient content length.'
        }
        
        const result = ReviewSchema.safeParse(review)
        expect(result.success).toBe(true)
      })

      // Test invalid ratings
      const invalidRatings = [0, 6, -1, 10]
      
      invalidRatings.forEach(rating => {
        const review = {
          rating,
          title: 'Test Review',
          content: 'This is a test review with sufficient content length.'
        }
        
        const result = ReviewSchema.safeParse(review)
        expect(result.success).toBe(false)
      })
    })
  })

  describe('InvestmentSchema', () => {
    it('should validate correct investment data', () => {
      const validInvestment = {
        type: 'investment' as const,
        amount: 1000,
        currency: 'USD',
        message: 'Great project, looking forward to supporting it!',
        isAnonymous: false
      }

      const result = InvestmentSchema.safeParse(validInvestment)
      expect(result.success).toBe(true)
    })

    it('should validate sponsorship data', () => {
      const validSponsorship = {
        type: 'sponsorship' as const,
        amount: 50,
        currency: 'USD',
        isAnonymous: true
      }

      const result = InvestmentSchema.safeParse(validSponsorship)
      expect(result.success).toBe(true)
    })

    it('should reject invalid investment data', () => {
      const invalidInvestment = {
        type: 'invalid' as any,
        amount: 0, // Too low
        currency: 'INVALID',
        message: '', // Empty when provided
        isAnonymous: 'not-boolean' as any
      }

      const result = InvestmentSchema.safeParse(invalidInvestment)
      expect(result.success).toBe(false)
    })
  })

  describe('WishlistItemSchema', () => {
    it('should validate correct wishlist item data', () => {
      const validWishlistItem = {
        title: 'Need a Task Management App',
        description: 'Looking for a comprehensive task management application with team collaboration features',
        category: 'productivity',
        requirements: [
          'User authentication',
          'Task creation and assignment',
          'Team collaboration',
          'Mobile responsive'
        ],
        budget: {
          min: 500,
          max: 2000,
          currency: 'USD'
        },
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
      }

      const result = WishlistItemSchema.safeParse(validWishlistItem)
      expect(result.success).toBe(true)
    })

    it('should reject invalid wishlist item data', () => {
      const invalidWishlistItem = {
        title: 'Bad', // Too short
        description: 'Short', // Too short
        category: '', // Empty
        requirements: [], // Empty array
        budget: {
          min: 2000, // Min greater than max
          max: 1000,
          currency: 'INVALID'
        },
        deadline: new Date(Date.now() - 24 * 60 * 60 * 1000) // Past date
      }

      const result = WishlistItemSchema.safeParse(invalidWishlistItem)
      expect(result.success).toBe(false)
    })

    it('should allow wishlist item without budget', () => {
      const wishlistItemNoBudget = {
        title: 'Open Source Contribution',
        description: 'Looking for developers to contribute to an open source project',
        category: 'open-source',
        requirements: [
          'Experience with React',
          'Knowledge of TypeScript',
          'Familiarity with Git'
        ]
      }

      const result = WishlistItemSchema.safeParse(wishlistItemNoBudget)
      expect(result.success).toBe(true)
    })
  })

  describe('Schema Integration', () => {
    it('should validate nested schemas correctly', () => {
      // Test app with reviews
      const appWithReviews = {
        title: 'Popular App',
        description: 'This app has many reviews and high ratings',
        category: 'productivity',
        tags: ['popular', 'reviewed'],
        pricing: {
          type: 'freemium' as const,
          currency: 'USD'
        }
      }

      const appResult = AppSchema.safeParse(appWithReviews)
      expect(appResult.success).toBe(true)

      // Test associated review
      const review = {
        rating: 5,
        title: 'Excellent app!',
        content: 'This app exceeded my expectations. The interface is intuitive and the features are comprehensive.'
      }

      const reviewResult = ReviewSchema.safeParse(review)
      expect(reviewResult.success).toBe(true)
    })

    it('should validate auction with bids', () => {
      const auction = {
        title: 'Premium App Auction',
        description: 'Auctioning a premium productivity app with advanced features',
        startingPrice: 100,
        reservePrice: 500,
        duration: 7
      }

      const auctionResult = AuctionSchema.safeParse(auction)
      expect(auctionResult.success).toBe(true)

      const bid = {
        amount: 250,
        auctionId: '507f1f77bcf86cd799439011'
      }

      const bidResult = BidSchema.safeParse(bid)
      expect(bidResult.success).toBe(true)
    })
  })
})