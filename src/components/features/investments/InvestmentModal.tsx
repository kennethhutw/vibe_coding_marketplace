'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { X, Gift, Users, Target } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { toast } from 'react-hot-toast';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface FundingCampaign {
  _id: string;
  title: string;
  description: string;
  fundingGoal: number;
  currentFunding: number;
  fundingProgress: number;
  daysRemaining: number;
  totalBackers: number;
  rewards: Array<{
    tier: string;
    title: string;
    description: string;
    minimumAmount: number;
    currentBackers: number;
    maxBackers?: number;
  }>;
}

interface InvestmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: FundingCampaign;
}

function InvestmentModalContent({ isOpen, onClose, campaign }: InvestmentModalProps) {
  const { data: session } = useSession();
  const stripe = useStripe();
  const elements = useElements();
  
  const [selectedReward, setSelectedReward] = useState<number>(0);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const selectedRewardData = campaign.rewards[selectedReward];
  const finalAmount = customAmount ? parseFloat(customAmount) : selectedRewardData?.minimumAmount || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements || !session) {
      toast.error('Please sign in to invest');
      return;
    }

    if (finalAmount < (selectedRewardData?.minimumAmount || 1)) {
      toast.error(`Minimum investment amount is $${selectedRewardData?.minimumAmount || 1}`);
      return;
    }

    setIsProcessing(true);

    try {
      // Create investment and get payment intent
      const response = await fetch('/api/investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          campaignId: campaign._id,
          amount: finalAmount,
          rewardTier: selectedRewardData?.tier,
          isAnonymous
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to create investment');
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

      toast.success('Thank you for your investment!');
      onClose();
      // Refresh the page to show updated data
      window.location.reload();

    } catch (error) {
      console.error('Investment error:', error);
      toast.error(error instanceof Error ? error.message : 'Investment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Invest in ${campaign.title}`}>
      <div className="max-w-2xl mx-auto">
        {/* Campaign Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="flex items-center justify-center mb-1">
                <Target className="w-4 h-4 text-gray-400" />
              </div>
              <div className="text-sm font-medium">{formatCurrency(campaign.fundingGoal)}</div>
              <div className="text-xs text-gray-500">Goal</div>
            </div>
            <div>
              <div className="flex items-center justify-center mb-1">
                <Users className="w-4 h-4 text-gray-400" />
              </div>
              <div className="text-sm font-medium">{campaign.totalBackers}</div>
              <div className="text-xs text-gray-500">Backers</div>
            </div>
            <div>
              <div className="text-sm font-medium">{campaign.daysRemaining}</div>
              <div className="text-xs text-gray-500">Days left</div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">
                {formatCurrency(campaign.currentFunding)} raised
              </span>
              <span className="text-sm text-gray-500">
                {campaign.fundingProgress.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(campaign.fundingProgress, 100)}%` }}
              />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Reward Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Choose Your Reward
            </label>
            <div className="space-y-3">
              {campaign.rewards.map((reward, index) => {
                const isAvailable = !reward.maxBackers || reward.currentBackers < reward.maxBackers;
                
                return (
                  <div
                    key={reward.tier}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedReward === index
                        ? 'border-blue-500 bg-blue-50'
                        : isAvailable
                        ? 'border-gray-200 hover:border-gray-300'
                        : 'border-gray-200 bg-gray-50 opacity-50'
                    }`}
                    onClick={() => isAvailable && setSelectedReward(index)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center">
                        <Gift className="w-4 h-4 text-gray-400 mr-2" />
                        <h4 className="font-medium text-gray-900">{reward.title}</h4>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">
                          {formatCurrency(reward.minimumAmount)}+
                        </div>
                        {reward.maxBackers && (
                          <div className="text-xs text-gray-500">
                            {reward.currentBackers}/{reward.maxBackers} claimed
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{reward.description}</p>
                    {!isAvailable && (
                      <div className="text-xs text-red-600 mt-2">
                        This reward tier is no longer available
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Investment Amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                $
              </span>
              <input
                type="number"
                placeholder={`Minimum ${formatCurrency(selectedRewardData?.minimumAmount || 0)}`}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min={selectedRewardData?.minimumAmount || 1}
                max="100000"
                step="1"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Enter a custom amount or use the minimum for the selected reward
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
              Invest anonymously (your name won't appear on the backer wall)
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
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium text-gray-900">Investment Amount:</span>
              <span className="text-xl font-bold text-blue-600">
                {formatCurrency(finalAmount)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm text-gray-600">
              <span>Reward:</span>
              <span>{selectedRewardData?.title}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isProcessing || !stripe || finalAmount < (selectedRewardData?.minimumAmount || 1)}
            >
              {isProcessing ? 'Processing...' : `Invest ${formatCurrency(finalAmount)}`}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

export function InvestmentModal(props: InvestmentModalProps) {
  return (
    <Elements stripe={stripePromise}>
      <InvestmentModalContent {...props} />
    </Elements>
  );
}