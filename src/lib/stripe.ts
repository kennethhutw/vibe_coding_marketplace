import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not defined in environment variables')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-06-20',
  typescript: true,
})

export const STRIPE_CONFIG = {
  publishableKey: process.env.STRIPE_PUBLISHABLE_KEY!,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  currency: 'usd',
  
  // Platform fees (in percentage)
  fees: {
    platform: 0.05, // 5% platform fee
    stripe: 0.029 + 0.30, // Stripe's fee: 2.9% + $0.30
  },
  
  // Escrow settings
  escrow: {
    holdPeriod: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    autoRelease: true,
  }
}

// Calculate fees for a transaction
export function calculateFees(amount: number): {
  platformFee: number
  stripeFee: number
  totalFees: number
  netAmount: number
} {
  const platformFee = Math.round(amount * STRIPE_CONFIG.fees.platform)
  const stripeFee = Math.round(amount * STRIPE_CONFIG.fees.stripe + 30) // $0.30 fixed fee
  const totalFees = platformFee + stripeFee
  const netAmount = amount - totalFees
  
  return {
    platformFee,
    stripeFee,
    totalFees,
    netAmount
  }
}

// Create payment intent for auction payment
export async function createAuctionPaymentIntent(
  amount: number,
  currency: string = 'usd',
  metadata: Record<string, string> = {}
): Promise<Stripe.PaymentIntent> {
  const fees = calculateFees(amount)
  
  return await stripe.paymentIntents.create({
    amount: amount, // Amount in cents
    currency: currency.toLowerCase(),
    automatic_payment_methods: {
      enabled: true,
    },
    metadata: {
      ...metadata,
      type: 'auction_payment',
      platformFee: fees.platformFee.toString(),
      stripeFee: fees.stripeFee.toString(),
    },
    // Hold funds for escrow period
    capture_method: 'manual',
  })
}

// Create payment intent for investment/sponsorship
export async function createInvestmentPaymentIntent(
  amount: number,
  currency: string = 'usd',
  metadata: Record<string, string> = {}
): Promise<Stripe.PaymentIntent> {
  const fees = calculateFees(amount)
  
  return await stripe.paymentIntents.create({
    amount: amount,
    currency: currency.toLowerCase(),
    automatic_payment_methods: {
      enabled: true,
    },
    metadata: {
      ...metadata,
      type: 'investment',
      platformFee: fees.platformFee.toString(),
      stripeFee: fees.stripeFee.toString(),
    },
    // Immediate capture for investments
    capture_method: 'automatic',
  })
}

// Capture payment (release from escrow)
export async function capturePayment(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
  return await stripe.paymentIntents.capture(paymentIntentId)
}

// Create refund
export async function createRefund(
  paymentIntentId: string,
  amount?: number,
  reason?: Stripe.RefundCreateParams.Reason
): Promise<Stripe.Refund> {
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
  
  if (!paymentIntent.charges.data[0]) {
    throw new Error('No charge found for this payment intent')
  }
  
  return await stripe.refunds.create({
    charge: paymentIntent.charges.data[0].id,
    amount,
    reason: reason || 'requested_by_customer',
  })
}

// Get payment method details
export async function getPaymentMethodDetails(paymentMethodId: string): Promise<Stripe.PaymentMethod> {
  return await stripe.paymentMethods.retrieve(paymentMethodId)
}

// Create customer for recurring payments
export async function createCustomer(
  email: string,
  name: string,
  metadata: Record<string, string> = {}
): Promise<Stripe.Customer> {
  return await stripe.customers.create({
    email,
    name,
    metadata,
  })
}

// Verify webhook signature
export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    STRIPE_CONFIG.webhookSecret
  )
}

// Format amount for display
export function formatAmount(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount / 100) // Convert from cents
}

// Convert amount to cents for Stripe
export function toCents(amount: number): number {
  return Math.round(amount * 100)
}

// Convert amount from cents
export function fromCents(amount: number): number {
  return amount / 100
}