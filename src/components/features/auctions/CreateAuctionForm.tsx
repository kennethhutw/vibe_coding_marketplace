'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Gavel, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/common'
import { App } from '@/types'

interface CreateAuctionFormProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: (auctionId: string) => void
  preselectedApp?: App
}

interface FormData {
  appId: string
  title: string
  description: string
  startingPrice: number
  reservePrice?: number
  duration: number
}

export default function CreateAuctionForm({
  isOpen,
  onClose,
  onSuccess,
  preselectedApp
}: CreateAuctionFormProps) {
  const { data: session } = useSession()
  const [formData, setFormData] = useState<FormData>({
    appId: preselectedApp?._id.toString() || '',
    title: '',
    description: '',
    startingPrice: 1,
    duration: 7
  })
  const [userApps, setUserApps] = useState<App[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingApps, setLoadingApps] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  
  // Fetch user's auctionable apps
  useEffect(() => {
    if (isOpen && session?.user && !preselectedApp) {
      fetchUserApps()
    }
  }, [isOpen, session, preselectedApp])
  
  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        appId: preselectedApp?._id.toString() || '',
        title: preselectedApp ? `${preselectedApp.title} - Auction` : '',
        description: '',
        startingPrice: 1,
        duration: 7
      })
      setError('')
      setSuccess(false)
    }
  }, [isOpen, preselectedApp])
  
  const fetchUserApps = async () => {
    setLoadingApps(true)
    try {
      const response = await fetch('/api/apps?creator=me&auctionable=true')
      const data = await response.json()
      
      if (data.success) {
        setUserApps(data.data.apps)
      } else {
        setError('Failed to load your apps')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load apps')
    } finally {
      setLoadingApps(false)
    }
  }
  
  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (error) setError('')
  }
  
  const validateForm = (): string | null => {
    if (!formData.appId) return 'Please select an app'
    if (!formData.title.trim()) return 'Title is required'
    if (formData.title.length < 5) return 'Title must be at least 5 characters'
    if (!formData.description.trim()) return 'Description is required'
    if (formData.description.length < 20) return 'Description must be at least 20 characters'
    if (formData.startingPrice < 1) return 'Starting price must be at least $1'
    if (formData.reservePrice && formData.reservePrice < formData.startingPrice) {
      return 'Reserve price must be greater than or equal to starting price'
    }
    if (formData.duration < 1 || formData.duration > 30) {
      return 'Duration must be between 1 and 30 days'
    }
    return null
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }
    
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/auctions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      
      const data = await response.json()
      
      if (data.success) {
        setSuccess(true)
        setTimeout(() => {
          onSuccess?.(data.data.auction._id)
          onClose()
        }, 2000)
      } else {
        setError(data.error?.message || 'Failed to create auction')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create auction')
    } finally {
      setLoading(false)
    }
  }
  
  const selectedApp = preselectedApp || userApps.find(app => app._id.toString() === formData.appId)
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Auction">
      <div className="max-w-2xl mx-auto">
        {success ? (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
            <h3 className="text-xl font-semibold mb-2">Auction Created Successfully!</h3>
            <p className="text-gray-600 mb-4">
              Your auction has been submitted for review and will be activated once approved.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>Redirecting...</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* App Selection */}
            {!preselectedApp && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select App to Auction
                </label>
                {loadingApps ? (
                  <div className="flex justify-center py-4">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : (
                  <select
                    value={formData.appId}
                    onChange={(e) => handleInputChange('appId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Choose an app...</option>
                    {userApps.map((app) => (
                      <option key={app._id.toString()} value={app._id.toString()}>
                        {app.title} ({app.category})
                      </option>
                    ))}
                  </select>
                )}
                {userApps.length === 0 && !loadingApps && (
                  <p className="text-sm text-gray-500 mt-1">
                    No auctionable apps found. Make sure your apps are marked as auctionable.
                  </p>
                )}
              </div>
            )}
            
            {/* Selected App Preview */}
            {selectedApp && (
              <Card className="p-4 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                    <Gavel className="w-6 h-6 text-gray-400" />
                  </div>
                  <div>
                    <h4 className="font-medium">{selectedApp.title}</h4>
                    <p className="text-sm text-gray-600">{selectedApp.category}</p>
                  </div>
                </div>
              </Card>
            )}
            
            {/* Auction Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auction Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Enter a compelling auction title..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                minLength={5}
                maxLength={100}
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.title.length}/100 characters
              </p>
            </div>
            
            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe what makes this app special and why bidders should be interested..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                minLength={20}
                maxLength={1000}
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.description.length}/1000 characters
              </p>
            </div>
            
            {/* Pricing */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Starting Price ($)
                </label>
                <input
                  type="number"
                  value={formData.startingPrice}
                  onChange={(e) => handleInputChange('startingPrice', parseFloat(e.target.value) || 0)}
                  min="1"
                  step="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reserve Price ($) <span className="text-gray-500">(Optional)</span>
                </label>
                <input
                  type="number"
                  value={formData.reservePrice || ''}
                  onChange={(e) => handleInputChange('reservePrice', e.target.value ? parseFloat(e.target.value) : undefined)}
                  min={formData.startingPrice}
                  step="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auction Duration (Days)
              </label>
              <select
                value={formData.duration}
                onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={1}>1 Day</option>
                <option value={3}>3 Days</option>
                <option value={7}>7 Days</option>
                <option value={14}>14 Days</option>
                <option value={30}>30 Days</option>
              </select>
            </div>
            
            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">{error}</span>
              </div>
            )}
            
            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-700">
                  <p className="font-medium mb-1">Important Notes:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• Your auction will be reviewed before going live</li>
                    <li>• You cannot modify the auction once bidding starts</li>
                    <li>• A reserve price ensures minimum sale value</li>
                    <li>• Platform fees apply to successful auctions</li>
                  </ul>
                </div>
              </div>
            </div>
            
            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={loading}
                loading={loading}
              >
                <Gavel className="w-4 h-4 mr-2" />
                {loading ? 'Creating...' : 'Create Auction'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}