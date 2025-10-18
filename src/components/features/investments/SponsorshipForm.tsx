'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/Button';
import { toast } from 'react-hot-toast';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface SponsorshipFormProps {
  appId: string;
  appTitle: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const SPONSORSHIP_AMOUNTS = [5, 10, 25, 50, 100, 250];

function SponsorshipFormContent({ appId, appTitle, onSuccess, onCancel }: SponsorshipFormProps) {
  const { data: session } = useSession();
  const stripe = useStripe();
  const elements = useElements();
  
  const [selectedAmount, setSelectedAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const finalAmount = customAmount ? parseFloat(customAmount) : selectedAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements || !session) {
      toast.error('Please sign in to sponsor this app');
      return;
    }

    if (finalAmount < 1 || finalAmount > 10000) {
      toast.error('Amount must be between $1 and $10,000');
      return;
    }

    setIsProcessing(true);

    try {
      // Create sponsorship and get payment intent
      const response = await fetch('/api/sponsorship', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          appId,
          amount: finalAmount,
          message: message.trim(),
          isAnonymous
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to create sponsorship');
      }

      // Confirm payment with Stripe
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error('Card element not found');
      }

      const { error: stripeError } = await stripe.confirmCardPayment(
        result.data.clientSecret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: session.user?.name || '',
              email: session.user?.email || '',
            },
          },
        }
      );

      if (stripeError) {
        throw new Error(stripeError.message || 'Payment failed');
      }

      toast.success('Thank you for your sponsorship!');
      onSuccess?.();

    } catch (error) {
      console.error('Sponsorship error:', error);
      toast.error(error instanceof Error ? error.message : 'Sponsorship failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Sponsor {appTitle}
        </h3>
        <p className="text-gray-600 text-sm">
          Support the development of this app with a one-time sponsorship
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Amount Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Sponsorship Amount
          </label>
          
          <div className="grid grid-cols-3 gap-2 mb-3">
            {SPONSORSHIP_AMOUNTS.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => {
                  setSelectedAmount(amount);
                  setCustomAmount('');
                }}
                className={`px-3 py-2 text-sm font-medium rounded-md border transition-colors ${
                  selectedAmount === amount && !customAmount
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                ${amount}
              </button>
            ))}
          </div>

          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
              $
            </span>
            <input
              type="number"
              placeholder="Custom amount"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="1"
              max="10000"
              step="0.01"
            />
          </div>
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message (Optional)
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Leave a message for the creator..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={3}
            maxLength={500}
          />
          <p className="text-xs text-gray-500 mt-1">
            {message.length}/500 characters
          </p>
        </div>

        {/* Anonymous Option */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="anonymous"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="anonymous" className="ml-2 text-sm text-gray-700">
            Sponsor anonymously
          </label>
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <div className="p-3 border border-gray-300 rounded-md">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Summary */}
        <div className="bg-gray-50 p-4 rounded-md">
          <div className="flex justify-between items-center">
            <span className="font-medium text-gray-900">Total:</span>
            <span className="text-xl font-bold text-blue-600">
              ${finalAmount.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1"
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1"
            disabled={isProcessing || !stripe || finalAmount < 1}
          >
            {isProcessing ? 'Processing...' : `Sponsor $${finalAmount.toFixed(2)}`}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function SponsorshipForm(props: SponsorshipFormProps) {
  return (
    <Elements stripe={stripePromise}>
      <SponsorshipFormContent {...props} />
    </Elements>
  );
}