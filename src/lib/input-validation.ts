import { z } from 'zod';
import { InputSanitizer } from './security';

// Custom validation schemas with security considerations
export const SecurityValidationSchemas = {
  // User input validation
  email: z.string()
    .email('Invalid email format')
    .max(254, 'Email too long')
    .transform(InputSanitizer.sanitizeEmail),

  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/, 
      'Password must contain uppercase, lowercase, number, and special character'),

  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username too long')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens')
    .transform(InputSanitizer.sanitizeString),

  displayName: z.string()
    .min(1, 'Display name is required')
    .max(50, 'Display name too long')
    .transform(InputSanitizer.sanitizeString),

  // Content validation
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title too long')
    .transform(InputSanitizer.sanitizeString),

  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description too long')
    .transform(InputSanitizer.sanitizeHtml),

  longDescription: z.string()
    .max(5000, 'Long description too long')
    .transform(InputSanitizer.sanitizeHtml),

  // URL validation
  url: z.string()
    .url('Invalid URL format')
    .max(2048, 'URL too long')
    .transform(InputSanitizer.sanitizeUrl),

  // Numeric validation with bounds
  price: z.number()
    .min(0, 'Price cannot be negative')
    .max(1000000, 'Price too high')
    .finite('Price must be a valid number'),

  bidAmount: z.number()
    .min(1, 'Bid amount must be at least $1')
    .max(1000000, 'Bid amount too high')
    .finite('Bid amount must be a valid number'),

  // Array validation
  tags: z.array(z.string().max(50).transform(InputSanitizer.sanitizeString))
    .max(10, 'Too many tags')
    .refine(tags => tags.every(tag => tag.length > 0), 'Empty tags not allowed'),

  // File validation
  imageUrl: z.string()
    .url('Invalid image URL')
    .refine(url => /\.(jpg|jpeg|png|gif|webp)$/i.test(url), 'Invalid image format'),

  // MongoDB ObjectId validation
  objectId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),

  // Search and filter validation
  searchQuery: z.string()
    .max(100, 'Search query too long')
    .transform(InputSanitizer.sanitizeString),

  category: z.string()
    .max(50, 'Category name too long')
    .transform(InputSanitizer.sanitizeString),

  // Pagination validation
  page: z.number()
    .int('Page must be an integer')
    .min(1, 'Page must be at least 1')
    .max(1000, 'Page number too high'),

  limit: z.number()
    .int('Limit must be an integer')
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit too high'),

  // Date validation
  date: z.string()
    .datetime('Invalid date format')
    .transform(str => new Date(str)),

  // Rating validation
  rating: z.number()
    .int('Rating must be an integer')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating cannot exceed 5'),
};

// Composite validation schemas for API endpoints
export const APIValidationSchemas = {
  // User registration
  userRegistration: z.object({
    email: SecurityValidationSchemas.email,
    password: SecurityValidationSchemas.password,
    username: SecurityValidationSchemas.username,
    displayName: SecurityValidationSchemas.displayName,
  }),

  // User login
  userLogin: z.object({
    email: SecurityValidationSchemas.email,
    password: z.string().min(1, 'Password is required'),
  }),

  // App creation
  appCreation: z.object({
    title: SecurityValidationSchemas.title,
    description: SecurityValidationSchemas.description,
    longDescription: SecurityValidationSchemas.longDescription.optional(),
    category: SecurityValidationSchemas.category,
    tags: SecurityValidationSchemas.tags,
    techStack: z.object({
      frontend: z.array(z.string().max(50)).optional(),
      backend: z.array(z.string().max(50)).optional(),
      database: z.array(z.string().max(50)).optional(),
    }).optional(),
    pricing: z.object({
      type: z.enum(['free', 'paid', 'freemium']),
      price: SecurityValidationSchemas.price.optional(),
      currency: z.string().length(3, 'Invalid currency code'),
    }),
    media: z.object({
      logo: SecurityValidationSchemas.imageUrl,
      screenshots: z.array(SecurityValidationSchemas.imageUrl).max(10),
      videos: z.array(SecurityValidationSchemas.url).max(5).optional(),
    }),
  }),

  // Auction creation
  auctionCreation: z.object({
    appId: SecurityValidationSchemas.objectId,
    title: SecurityValidationSchemas.title,
    description: SecurityValidationSchemas.description,
    startingPrice: SecurityValidationSchemas.price,
    reservePrice: SecurityValidationSchemas.price.optional(),
    duration: z.number().int().min(1).max(30), // days
  }),

  // Bid submission
  bidSubmission: z.object({
    auctionId: SecurityValidationSchemas.objectId,
    amount: SecurityValidationSchemas.bidAmount,
  }),

  // Review creation
  reviewCreation: z.object({
    appId: SecurityValidationSchemas.objectId,
    rating: SecurityValidationSchemas.rating,
    title: SecurityValidationSchemas.title,
    content: SecurityValidationSchemas.description,
    pros: z.array(z.string().max(100)).max(5).optional(),
    cons: z.array(z.string().max(100)).max(5).optional(),
  }),

  // Investment/Sponsorship
  investment: z.object({
    appId: SecurityValidationSchemas.objectId,
    type: z.enum(['sponsorship', 'investment']),
    amount: SecurityValidationSchemas.price,
    currency: z.string().length(3),
    message: z.string().max(500).optional(),
    isAnonymous: z.boolean(),
  }),

  // Search and filtering
  appSearch: z.object({
    query: SecurityValidationSchemas.searchQuery.optional(),
    category: SecurityValidationSchemas.category.optional(),
    minPrice: SecurityValidationSchemas.price.optional(),
    maxPrice: SecurityValidationSchemas.price.optional(),
    minRating: SecurityValidationSchemas.rating.optional(),
    tags: z.array(z.string().max(50)).max(10).optional(),
    sortBy: z.enum(['newest', 'oldest', 'rating', 'downloads', 'price']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
    page: SecurityValidationSchemas.page.optional().default(1),
    limit: SecurityValidationSchemas.limit.optional().default(20),
  }),

  // Profile update
  profileUpdate: z.object({
    displayName: SecurityValidationSchemas.displayName.optional(),
    bio: z.string().max(500).transform(InputSanitizer.sanitizeHtml).optional(),
    website: SecurityValidationSchemas.url.optional(),
    location: z.string().max(100).transform(InputSanitizer.sanitizeString).optional(),
    socialLinks: z.object({
      github: SecurityValidationSchemas.url.optional(),
      twitter: SecurityValidationSchemas.url.optional(),
      linkedin: SecurityValidationSchemas.url.optional(),
    }).optional(),
    skills: z.array(z.string().max(50)).max(20).optional(),
  }),
};

// Validation middleware helper
export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  errors?: string[];
} {
  try {
    const result = schema.parse(data);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        errors: error.errors.map(err => `${err.path.join('.')}: ${err.message}`),
      };
    }
    
    return {
      success: false,
      errors: ['Validation failed'],
    };
  }
}

// SQL injection prevention patterns
export const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/i,
  /(\b(OR|AND)\s+\d+\s*=\s*\d+)/i,
  /('|(\\')|(;)|(--)|(\|)|(\*)|(%)|(\+))/,
  /(\b(SCRIPT|JAVASCRIPT|VBSCRIPT|ONLOAD|ONERROR|ONCLICK)\b)/i,
];

// XSS prevention patterns
export const XSS_PATTERNS = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
  /javascript:/gi,
  /on\w+\s*=/gi,
  /<img[^>]+src[\\s]*=[\\s]*["\']javascript:/gi,
];

// Input validation helper functions
export function containsSQLInjection(input: string): boolean {
  return SQL_INJECTION_PATTERNS.some(pattern => pattern.test(input));
}

export function containsXSS(input: string): boolean {
  return XSS_PATTERNS.some(pattern => pattern.test(input));
}

export function validateAndSanitizeInput(input: string, type: 'html' | 'string' | 'email' | 'url' = 'string'): {
  isValid: boolean;
  sanitized: string;
  errors: string[];
} {
  const errors: string[] = [];
  
  // Check for malicious patterns
  if (containsSQLInjection(input)) {
    errors.push('Input contains potentially malicious SQL patterns');
  }
  
  if (containsXSS(input)) {
    errors.push('Input contains potentially malicious script patterns');
  }
  
  // Sanitize based on type
  let sanitized: string;
  switch (type) {
    case 'html':
      sanitized = InputSanitizer.sanitizeHtml(input);
      break;
    case 'email':
      sanitized = InputSanitizer.sanitizeEmail(input);
      break;
    case 'url':
      sanitized = InputSanitizer.sanitizeUrl(input);
      break;
    default:
      sanitized = InputSanitizer.sanitizeString(input);
  }
  
  return {
    isValid: errors.length === 0,
    sanitized,
    errors,
  };
}