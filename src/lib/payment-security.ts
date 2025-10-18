import { z } from 'zod'
import { rateLimit } from '@/lib/rate-limit'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import Transaction from '@/models/Transaction'

// Rate limiting configurations
export const paymentRateLimits = {
  createPayment: rateLimit({
    interval: 60 * 1000, // 1 minute
    uniqueTokenPerInterval: 10, // 10 requests per minute per user
  }),
  
  processRefund: rateLimit({
    interval: 60 * 1000, // 1 minute
    uniqueTokenPerInterval: 5, // 5 refunds per minute per user
  }),
  
  disputeCreation: rateLimit({
    interval: 60 * 60 * 1000, // 1 hour
    uniqueTokenPerInterval: 3, // 3 disputes per hour per user
  })
}

// Payment validation schemas
export const PaymentValidationSchemas = {
  amount: z.number()
    .min(1, 'Amount must be at least $0.01')
    .max(100000, 'Amount cannot exceed $1,000.00')
    .refine(amount => Number.isInteger(amount * 100), 'Invalid amount precision'),
    
  currency: z.string()
    .length(3, 'Currency must be 3 characters')
    .regex(/^[A-Z]{3}$/, 'Currency must be uppercase letters')
    .refine(currency => ['USD', 'EUR', 'GBP', 'CAD', 'AUD'].includes(currency), 'Unsupported currency'),
    
  description: z.string()
    .min(5, 'Description must be at least 5 characters')
    .max(500, 'Description cannot exceed 500 characters')
    .regex(/^[a-zA-Z0-9\s\-_.,!?()]+$/, 'Description contains invalid characters'),
    
  metadata: z.record(z.string())
    .refine(metadata => Object.keys(metadata).length <= 20, 'Too many metadata fields')
    .refine(
      metadata => Object.values(metadata).every(value => value.length <= 500),
      'Metadata values too long'
    )
}

// Security validation functions
export async function validatePaymentSecurity(
  userId: string,
  amount: number,
  type: string,
  relatedEntityId: string
): Promise<{ isValid: boolean; error?: string }> {
  try {
    // Check for suspicious payment patterns
    const recentTransactions = await Transaction.find({
      user: userId,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // Last 24 hours
      status: { $in: ['completed', 'processing'] }
    })

    // Check for excessive payment frequency
    if (recentTransactions.length > 50) {
      return {
        isValid: false,
        error: 'Too many transactions in the last 24 hours. Please contact support.'
      }
    }

    // Check for duplicate payments
    const duplicatePayment = await Transaction.findOne({
      user: userId,
      amount: amount * 100, // Convert to cents
      'relatedEntity.id': relatedEntityId,
      type,
      createdAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) }, // Last 5 minutes
      status: { $in: ['pending', 'processing', 'completed'] }
    })

    if (duplicatePayment) {
      return {
        isValid: false,
        error: 'Duplicate payment detected. Please wait before trying again.'
      }
    }

    // Check for unusual amount patterns
    const totalAmount = recentTransactions.reduce((sum, tx) => sum + tx.amount, 0)
    if (totalAmount > 1000000) { // $10,000 in 24 hours
      return {
        isValid: false,
        error: 'Daily transaction limit exceeded. Please contact support for higher limits.'
      }
    }

    // Check for rapid-fire payments
    const recentPayments = recentTransactions.filter(
      tx => tx.createdAt > new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
    )
    
    if (recentPayments.length > 5) {
      return {
        isValid: false,
        error: 'Too many payments in a short time. Please wait before trying again.'
      }
    }

    return { isValid: true }

  } catch (error) {
    console.error('Payment security validation error:', error)
    return {
      isValid: false,
      error: 'Security validation failed. Please try again.'
    }
  }
}

// Fraud detection patterns
export function detectFraudulentPatterns(
  transactions: any[],
  userAgent?: string,
  ipAddress?: string
): { riskScore: number; flags: string[] } {
  let riskScore = 0
  const flags: string[] = []

  // Check for rapid succession payments
  const rapidPayments = transactions.filter(
    tx => tx.createdAt > new Date(Date.now() - 10 * 60 * 1000) // Last 10 minutes
  )
  
  if (rapidPayments.length > 3) {
    riskScore += 30
    flags.push('rapid_payments')
  }

  // Check for round number amounts (potential testing)
  const roundAmounts = transactions.filter(tx => tx.amount % 10000 === 0) // Multiples of $100
  if (roundAmounts.length > 2) {
    riskScore += 20
    flags.push('round_amounts')
  }

  // Check for failed payment attempts
  const failedPayments = transactions.filter(tx => tx.status === 'failed')
  if (failedPayments.length > 5) {
    riskScore += 25
    flags.push('multiple_failures')
  }

  // Check for unusual user agent patterns
  if (userAgent) {
    const suspiciousAgents = ['curl', 'wget', 'python', 'bot', 'crawler']
    if (suspiciousAgents.some(agent => userAgent.toLowerCase().includes(agent))) {
      riskScore += 40
      flags.push('suspicious_user_agent')
    }
  }

  // Check for high-value transactions from new accounts
  const highValueTx = transactions.find(tx => tx.amount > 50000) // $500+
  if (highValueTx) {
    const accountAge = Date.now() - new Date(transactions[0].createdAt).getTime()
    const daysSinceCreation = accountAge / (24 * 60 * 60 * 1000)
    
    if (daysSinceCreation < 1) {
      riskScore += 50
      flags.push('high_value_new_account')
    }
  }

  return { riskScore, flags }
}

// Input sanitization
export function sanitizePaymentInput(input: any): any {
  if (typeof input === 'string') {
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/['"]/g, '') // Remove quotes
      .substring(0, 1000) // Limit length
  }
  
  if (typeof input === 'number') {
    return Math.max(0, Math.min(input, 1000000)) // Clamp between 0 and $10,000
  }
  
  if (typeof input === 'object' && input !== null) {
    const sanitized: any = {}
    for (const [key, value] of Object.entries(input)) {
      if (typeof key === 'string' && key.length <= 50) {
        sanitized[key.replace(/[^a-zA-Z0-9_]/g, '')] = sanitizePaymentInput(value)
      }
    }
    return sanitized
  }
  
  return input
}

// Payment method validation
export function validatePaymentMethod(paymentMethod: any): { isValid: boolean; error?: string } {
  if (!paymentMethod) {
    return { isValid: false, error: 'Payment method is required' }
  }

  // Validate card details if present
  if (paymentMethod.type === 'card') {
    if (!paymentMethod.last4 || !/^\d{4}$/.test(paymentMethod.last4)) {
      return { isValid: false, error: 'Invalid card last 4 digits' }
    }
    
    if (!paymentMethod.brand || !['visa', 'mastercard', 'amex', 'discover'].includes(paymentMethod.brand.toLowerCase())) {
      return { isValid: false, error: 'Unsupported card brand' }
    }
  }

  return { isValid: true }
}

// Transaction amount validation
export function validateTransactionAmount(
  amount: number,
  currency: string,
  type: string
): { isValid: boolean; error?: string } {
  // Minimum amounts by currency
  const minimums: Record<string, number> = {
    USD: 0.50,
    EUR: 0.50,
    GBP: 0.30,
    CAD: 0.50,
    AUD: 0.50
  }

  // Maximum amounts by transaction type
  const maximums: Record<string, number> = {
    auction_payment: 10000,
    investment: 5000,
    sponsorship: 1000
  }

  const minAmount = minimums[currency] || 0.50
  const maxAmount = maximums[type] || 10000

  if (amount < minAmount) {
    return {
      isValid: false,
      error: `Minimum amount is ${minAmount} ${currency}`
    }
  }

  if (amount > maxAmount) {
    return {
      isValid: false,
      error: `Maximum amount for ${type} is ${maxAmount} ${currency}`
    }
  }

  return { isValid: true }
}

// Escrow validation
export function validateEscrowEligibility(
  transactionType: string,
  amount: number,
  userTrustScore?: number
): { isEligible: boolean; reason?: string } {
  // Only auction payments are eligible for escrow
  if (transactionType !== 'auction_payment') {
    return {
      isEligible: false,
      reason: 'Only auction payments are eligible for escrow'
    }
  }

  // Minimum amount for escrow
  if (amount < 10) { // $10 minimum
    return {
      isEligible: false,
      reason: 'Amount too low for escrow protection'
    }
  }

  // Check user trust score if available
  if (userTrustScore !== undefined && userTrustScore < 0.3) {
    return {
      isEligible: false,
      reason: 'User trust score too low for escrow'
    }
  }

  return { isEligible: true }
}

// Generate secure transaction reference
export function generateSecureReference(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 15)
  const checksum = (timestamp + random).split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0).toString(36)
  
  return `TXN-${timestamp}-${random}-${checksum}`.toUpperCase()
}