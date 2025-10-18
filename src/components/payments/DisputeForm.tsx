'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertTriangle, FileText, Loader2, Upload } from 'lucide-react'
import toast from 'react-hot-toast'

interface DisputeFormProps {
  transactionId: string
  transactionDetails: {
    invoiceNumber: string
    amount: number
    currency: string
    description: string
  }
  onSuccess: () => void
  onCancel: () => void
}

interface Evidence {
  type: 'text' | 'image' | 'document' | 'link'
  content: string
}

export default function DisputeForm({
  transactionId,
  transactionDetails,
  onSuccess,
  onCancel
}: DisputeFormProps) {
  const [formData, setFormData] = useState({
    type: '',
    title: '',
    description: ''
  })
  const [evidence, setEvidence] = useState<Evidence[]>([])
  const [newEvidence, setNewEvidence] = useState<Evidence>({
    type: 'text',
    content: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const disputeTypes = [
    { value: 'payment_issue', label: 'Payment Issue' },
    { value: 'delivery_issue', label: 'Delivery Issue' },
    { value: 'quality_issue', label: 'Quality Issue' },
    { value: 'fraud', label: 'Fraud' },
    { value: 'other', label: 'Other' }
  ]

  const evidenceTypes = [
    { value: 'text', label: 'Text Description' },
    { value: 'image', label: 'Image/Screenshot' },
    { value: 'document', label: 'Document' },
    { value: 'link', label: 'Link/URL' }
  ]

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError(null)
  }

  const addEvidence = () => {
    if (!newEvidence.content.trim()) {
      toast.error('Please provide evidence content')
      return
    }

    setEvidence(prev => [...prev, { ...newEvidence }])
    setNewEvidence({ type: 'text', content: '' })
  }

  const removeEvidence = (index: number) => {
    setEvidence(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.type || !formData.title.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields')
      return
    }

    if (formData.title.length < 5) {
      setError('Title must be at least 5 characters long')
      return
    }

    if (formData.description.length < 20) {
      setError('Description must be at least 20 characters long')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/disputes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transactionId,
          type: formData.type,
          title: formData.title,
          description: formData.description,
          evidence
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success('Dispute created successfully')
        onSuccess()
      } else {
        setError(result.error || 'Failed to create dispute')
      }
    } catch (err) {
      setError('Failed to create dispute. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          Create Dispute
        </CardTitle>
        <div className="text-sm text-gray-600">
          Transaction: {transactionDetails.invoiceNumber} • 
          {transactionDetails.amount < 0 ? '-' : ''}
          ${Math.abs(transactionDetails.amount / 100).toFixed(2)} {transactionDetails.currency}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dispute Type */}
          <div className="space-y-2">
            <Label htmlFor="type">Dispute Type *</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => handleInputChange('type', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select dispute type" />
              </SelectTrigger>
              <SelectContent>
                {disputeTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Brief summary of the issue"
              maxLength={200}
            />
            <div className="text-xs text-gray-500">
              {formData.title.length}/200 characters
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Detailed description of the issue, including what happened and what you expected"
              rows={6}
              maxLength={2000}
            />
            <div className="text-xs text-gray-500">
              {formData.description.length}/2000 characters (minimum 20)
            </div>
          </div>

          {/* Evidence Section */}
          <div className="space-y-4">
            <Label>Supporting Evidence</Label>
            
            {/* Existing Evidence */}
            {evidence.length > 0 && (
              <div className="space-y-2">
                {evidence.map((item, index) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                    <FileText className="h-4 w-4 text-gray-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium capitalize">
                        {item.type.replace('_', ' ')}
                      </div>
                      <div className="text-xs text-gray-600 truncate">
                        {item.content}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeEvidence(index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Evidence */}
            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex gap-3">
                <Select
                  value={newEvidence.type}
                  onValueChange={(value: any) => 
                    setNewEvidence(prev => ({ ...prev, type: value }))
                  }
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {evidenceTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  onClick={addEvidence}
                  disabled={!newEvidence.content.trim()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Add Evidence
                </Button>
              </div>
              
              {newEvidence.type === 'text' && (
                <Textarea
                  value={newEvidence.content}
                  onChange={(e) => 
                    setNewEvidence(prev => ({ ...prev, content: e.target.value }))
                  }
                  placeholder="Describe additional details or context"
                  rows={3}
                />
              )}
              
              {newEvidence.type === 'link' && (
                <Input
                  value={newEvidence.content}
                  onChange={(e) => 
                    setNewEvidence(prev => ({ ...prev, content: e.target.value }))
                  }
                  placeholder="https://example.com/evidence"
                  type="url"
                />
              )}
              
              {(newEvidence.type === 'image' || newEvidence.type === 'document') && (
                <div className="text-sm text-gray-600">
                  <p>Please provide a link to your {newEvidence.type} or describe it in detail.</p>
                  <Input
                    value={newEvidence.content}
                    onChange={(e) => 
                      setNewEvidence(prev => ({ ...prev, content: e.target.value }))
                    }
                    placeholder={`Link to ${newEvidence.type} or description`}
                    className="mt-2"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Important Notice */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Important:</strong> Creating a dispute will pause any automatic processes 
              related to this transaction. Please ensure you have tried to resolve the issue 
              directly with the other party first.
            </AlertDescription>
          </Alert>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Dispute...
                </>
              ) : (
                'Create Dispute'
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}