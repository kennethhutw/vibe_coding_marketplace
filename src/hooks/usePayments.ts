import { useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { loadStripe } from '@stripe/stripe-js'
import { toast } from 'react-hot-toast'
import { PaymentRequest, Transaction, PaymentFees } from '@/types'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface UsePaymentsReturn {
  // State
  isLoading: boolean
  error: string | null
  
  // Payment operations
  createAuctionPayment: (auctionId: string, amount: number) => Promise<{ clientSecret: string; transactionId: string } | null>
  createInvestmentPayment: (appId: string, amount: number, type: 'investment' | 'sponsorship', message?: string, isAnonymous?: boolean) => Promise<{ clientSecret: string; transactionId: string } | null>
  confirmPayment: (paymentIntentId: string) => Promise<boolean>
  
  // Transaction management
  getTransactionHistory: (filters?: any) => Promise<{ transactions: Transaction[]; pagination: any } | null>
  requestRefund: (transactionId: string, reason?: string) => Promise<boolean>
  
  // Dispute management
  createDispute: (transactionId: string, type: string, title: string, description: string, evidence?: any[]) => Promise<boolean>
  
  // Utility functions
  calculateFees: (amount: number) => PaymentFees
  formatAmount: (amount: number, currency?: string) => string
}

export function usePayments(): UsePaymentsReturn {
  const { data: session } = useSession()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleError = useCallback((error: any, defaultMessage: string) => {
    console.error('Payment error:', error)
    const message = error?.response?.data?.error?.message || error?.message || defaultMessage
    setError(message)
    toast.error(message)
    return null
  }, [])

  const createAuctionPayment = useCallback(async (auctionId: string, amount: number) => {
    if (!session?.user) {
      toast.error('請先登入')
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/payments?type=auction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          auctionId,
          amount
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || '創建付款失敗')
      }

      return {
        clientSecret: data.data.clientSecret,
        transactionId: data.data.transactionId
      }

    } catch (error) {
      return handleError(error, '創建拍賣付款失敗')
    } finally {
      setIsLoading(false)
    }
  }, [session, handleError])

  const createInvestmentPayment = useCallback(async (
    appId: string, 
    amount: number, 
    type: 'investment' | 'sponsorship',
    message?: string,
    isAnonymous?: boolean
  ) => {
    if (!session?.user) {
      toast.error('請先登入')
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/payments?type=investment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          appId,
          amount,
          type,
          message,
          isAnonymous
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || '創建付款失敗')
      }

      return {
        clientSecret: data.data.clientSecret,
        transactionId: data.data.transactionId
      }

    } catch (error) {
      return handleError(error, '創建投資付款失敗')
    } finally {
      setIsLoading(false)
    }
  }, [session, handleError])

  const confirmPayment = useCallback(async (paymentIntentId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentIntentId
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || '確認付款失敗')
      }

      toast.success('付款成功！')
      return true

    } catch (error) {
      handleError(error, '確認付款失敗')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [handleError])

  const getTransactionHistory = useCallback(async (filters: any = {}) => {
    if (!session?.user) {
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params.append(key, String(value))
        }
      })

      const response = await fetch(`/api/payments?${params.toString()}`)
      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || '獲取交易記錄失敗')
      }

      return data.data

    } catch (error) {
      return handleError(error, '獲取交易記錄失敗')
    } finally {
      setIsLoading(false)
    }
  }, [session, handleError])

  const requestRefund = useCallback(async (transactionId: string, reason?: string) => {
    if (!session?.user) {
      toast.error('請先登入')
      return false
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/payments/refund', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transactionId,
          reason
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || '申請退款失敗')
      }

      toast.success('退款申請已提交')
      return true

    } catch (error) {
      handleError(error, '申請退款失敗')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [session, handleError])

  const createDispute = useCallback(async (
    transactionId: string,
    type: string,
    title: string,
    description: string,
    evidence: any[] = []
  ) => {
    if (!session?.user) {
      toast.error('請先登入')
      return false
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/payments/disputes?action=create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transactionId,
          type,
          title,
          description,
          evidence
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || '創建爭議失敗')
      }

      toast.success('爭議已創建')
      return true

    } catch (error) {
      handleError(error, '創建爭議失敗')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [session, handleError])

  const calculateFees = useCallback((amount: number): PaymentFees => {
    const platformFeeRate = 0.05 // 5%
    const stripeFeeRate = 0.029 // 2.9%
    const stripeFixedFee = 0.30 // $0.30

    const platformFee = Math.round(amount * platformFeeRate * 100) / 100
    const stripeFee = Math.round((amount * stripeFeeRate + stripeFixedFee) * 100) / 100
    const totalFees = platformFee + stripeFee
    const netAmount = amount - totalFees

    return {
      platformFee,
      stripeFee,
      totalFees,
      netAmount
    }
  }, [])

  const formatAmount = useCallback((amount: number, currency: string = 'USD'): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  }, [])

  return {
    isLoading,
    error,
    createAuctionPayment,
    createInvestmentPayment,
    confirmPayment,
    getTransactionHistory,
    requestRefund,
    createDispute,
    calculateFees,
    formatAmount
  }
}