'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { TrendingUp, DollarSign, Loader2, Info } from 'lucide-react'
import { useInvestments } from '@/hooks/useInvestments'
import { toast } from 'react-hot-toast'

interface InvestmentFormProps {
  appId: string
  appTitle: string
  fundingGoal?: number
  currentFunding?: number
  onSuccess?: () => void
  onCancel?: () => void
}

const PRESET_AMOUNTS = [100, 250, 500, 1000, 2500, 5000]

export function InvestmentForm({ 
  appId, 
  appTitle, 
  fundingGoal, 
  currentFunding = 0,
  onSuccess, 
  onCancel 
}: InvestmentFormProps) {
  const [amount, setAmount] = useState<number>(100)
  const [customAmount, setCustomAmount] = useState<string>('')
  const [message, setMessage] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { createInvestment } = useInvestments()

  const handleAmountSelect = (selectedAmount: number) => {
    setAmount(selectedAmount)
    setCustomAmount('')
  }

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value)
    const numValue = parseFloat(value)
    if (!isNaN(numValue) && numValue > 0) {
      setAmount(numValue)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (amount < 50) {
      toast.error('Minimum investment amount is $50')
      return
    }

    setIsSubmitting(true)

    try {
      await createInvestment({
        appId,
        type: 'investment',
        amount,
        currency: 'USD',
        message: message.trim() || undefined,
        isAnonymous
      })

      toast.success('Investment submitted successfully!')
      onSuccess?.()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to process investment')
    } finally {
      setIsSubmitting(false)
    }
  }

  const remainingFunding = fundingGoal ? Math.max(0, fundingGoal - currentFunding) : 0
  const progressPercentage = fundingGoal ? Math.min(100, (currentFunding / fundingGoal) * 100) : 0

  return (
    <Card className="p-6 max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <TrendingUp className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">
          Invest in {appTitle}
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Support the future development of this app
        </p>
      </div>

      {/* Funding Progress */}
      {fundingGoal && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Funding Progress</span>
            <span className="text-sm text-gray-600">
              ${currentFunding.toLocaleString()} / ${fundingGoal.toLocaleString()}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div 
              className="bg-green-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span>{progressPercentage.toFixed(1)}% funded</span>
            <span>${remainingFunding.toLocaleString()} remaining</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount Selection */}
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-3 block">
            Investment Amount
          </Label>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {PRESET_AMOUNTS.map((presetAmount) => (
              <button
                key={presetAmount}
                type="button"
                onClick={() => handleAmountSelect(presetAmount)}
                className={`p-2 text-sm font-medium rounded-lg border transition-colors ${
                  amount === presetAmount && !customAmount
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-300 text-gray-700 hover:border-gray-400'
                }`}
              >
                ${presetAmount.toLocaleString()}
              </button>
            ))}
          </div>
          
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="number"
              placeholder="Custom amount (min $50)"
              value={customAmount}
              onChange={(e) => handleCustomAmountChange(e.target.value)}
              className="pl-10"
              min="50"
              step="1"
            />
          </div>
        </div>

        {/* Investment Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-blue-800">
              <p className="font-medium mb-1">Investment Terms:</p>
              <ul className="space-y-1">
                <li>• Minimum investment: $50</li>
                <li>• Platform fee: 5% of investment</li>
                <li>• Funds released when goals are met</li>
                <li>• Recognition on investor wall</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Message */}
        <div>
          <Label htmlFor="message" className="text-sm font-medium text-gray-700">
            Message to Creator (Optional)
          </Label>
          <Textarea
            id="message"
            placeholder="Share your thoughts or expectations..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            maxLength={500}
            className="mt-1"
          />
          <p className="text-xs text-gray-500 mt-1">
            {message.length}/500 characters
          </p>
        </div>

        {/* Anonymous Option */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="anonymous"
            checked={isAnonymous}
            onCheckedChange={setIsAnonymous}
          />
          <Label htmlFor="anonymous" className="text-sm text-gray-700">
            Invest anonymously
          </Label>
        </div>

        {/* Summary */}
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Investment Amount:</span>
            <span className="font-medium">${amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center text-sm mt-1">
            <span className="text-gray-600">Platform Fee (5%):</span>
            <span className="font-medium">${(amount * 0.05).toLocaleString()}</span>
          </div>
          <div className="border-t border-gray-200 mt-2 pt-2">
            <div className="flex justify-between items-center font-medium">
              <span>Total:</span>
              <span>${(amount * 1.05).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3 pt-2">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            className="flex-1 bg-green-600 hover:bg-green-700"
            disabled={isSubmitting || amount < 50}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4 mr-2" />
                Invest ${amount.toLocaleString()}
              </>
            )}
          </Button>
        </div>
      </form>
    </Card>
  )
}