'use client'

import { useState, useEffect } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js'
import { usePayments } from '@/hooks/usePayments'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Separator } from '@/components/ui/Separator'
import { toast } from 'react-hot-toast'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface PaymentFormProps {
  amount: number
  type: 'auction' | 'investment' | 'sponsorship'
  relatedId: string
  onSuccess?: (transactionId: string) => void
  onCancel?: () => void
  metadata?: {
    title?: string
    description?: string
    message?: string
    isAnonymous?: boolean
  }
}

function PaymentFormContent({ amount, type, relatedId, onSuccess, onCancel, metadata }: PaymentFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const { calculateFees, formatAmount, isLoading } = usePayments()
  const [processing, setProcessing] = useState(false)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [transactionId, setTransactionId] = useState<string | null>(null)

  const fees = calculateFees(amount)

  useEffect(() => {
    // Create payment intent when component mounts
    const createPaymentIntent = async () => {
      try {
        let response
        
        if (type === 'auction') {
          response = await fetch('/api/payments?type=auction', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              auctionId: relatedId,
              amount
            })
          })
        } else {
          response = await fetch('/api/payments?type=investment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              appId: relatedId,
              amount,
              type,
              message: metadata?.message,
              isAnonymous: metadata?.isAnonymous
            })
          })
        }

        const data = await response.json()
        
        if (data.success) {
          setClientSecret(data.data.clientSecret)
          setTransactionId(data.data.transactionId)
        } else {
          toast.error(data.error?.message || '創建付款失敗')
        }
      } catch (error) {
        console.error('Error creating payment intent:', error)
        toast.error('創建付款失敗')
      }
    }

    createPaymentIntent()
  }, [amount, type, relatedId, metadata])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements || !clientSecret) {
      return
    }

    setProcessing(true)

    const cardElement = elements.getElement(CardElement)
    if (!cardElement) {
      setProcessing(false)
      return
    }

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        }
      })

      if (error) {
        toast.error(error.message || '付款失敗')
      } else if (paymentIntent?.status === 'succeeded') {
        // Confirm payment on server
        const confirmResponse = await fetch('/api/payments/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentIntentId: paymentIntent.id
          })
        })

        const confirmData = await confirmResponse.json()
        
        if (confirmData.success) {
          toast.success('付款成功！')
          onSuccess?.(transactionId!)
        } else {
          toast.error('付款確認失敗')
        }
      }
    } catch (error) {
      console.error('Payment error:', error)
      toast.error('付款處理失敗')
    } finally {
      setProcessing(false)
    }
  }

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
    },
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>
          {type === 'auction' && '拍賣付款'}
          {type === 'investment' && '投資付款'}
          {type === 'sponsorship' && '贊助付款'}
        </CardTitle>
        {metadata?.title && (
          <p className="text-sm text-gray-600">{metadata.title}</p>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Payment Summary */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>金額</span>
            <span>{formatAmount(amount)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>平台手續費 (5%)</span>
            <span>{formatAmount(fees.platformFee)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>支付手續費</span>
            <span>{formatAmount(fees.stripeFee)}</span>
          </div>
          <Separator />
          <div className="flex justify-between font-semibold">
            <span>總計</span>
            <span>{formatAmount(amount)}</span>
          </div>
          <div className="flex justify-between text-sm text-green-600">
            <span>創作者收到</span>
            <span>{formatAmount(fees.netAmount)}</span>
          </div>
        </div>

        {/* Payment Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 border rounded-md">
            <CardElement options={cardElementOptions} />
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={processing}
              className="flex-1"
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={!stripe || processing || isLoading}
              className="flex-1"
            >
              {processing ? '處理中...' : `付款 ${formatAmount(amount)}`}
            </Button>
          </div>
        </form>

        {/* Security Notice */}
        <div className="text-xs text-gray-500 text-center">
          <p>🔒 您的付款資訊經過加密保護</p>
          <p>由 Stripe 安全處理，我們不會儲存您的卡片資訊</p>
        </div>
      </CardContent>
    </Card>
  )
}

export function PaymentForm(props: PaymentFormProps) {
  return (
    <Elements stripe={stripePromise}>
      <PaymentFormContent {...props} />
    </Elements>
  )
}