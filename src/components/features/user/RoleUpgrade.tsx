'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { toast } from 'react-hot-toast'
import { MdStar, MdCode, MdTrendingUp } from 'react-icons/md'

interface RoleUpgradeProps {
  currentRole: string
  onRoleUpdated?: (newRole: string) => void
}

export function RoleUpgrade({ currentRole, onRoleUpdated }: RoleUpgradeProps) {
  const { data: session, update } = useSession()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [reason, setReason] = useState('')

  const handleUpgradeToCreator = async () => {
    setIsLoading(true)

    try {
      const response = await fetch('/api/user/upgrade-role', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          targetRole: 'creator',
          reason: reason.trim() || undefined
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upgrade role')
      }

      // Update session
      await update({
        role: 'creator'
      })

      toast.success('Congratulations! You are now a creator!')
      setIsModalOpen(false)
      onRoleUpdated?.('creator')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to upgrade role')
    } finally {
      setIsLoading(false)
    }
  }

  if (currentRole !== 'user') {
    return null
  }

  return (
    <>
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <MdStar className="text-2xl text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Become a Creator
            </h3>
            <p className="text-gray-600 mb-4">
              Unlock the ability to create and sell apps, start auctions, and build your portfolio on the platform.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="flex items-center gap-2">
                <MdCode className="text-blue-600" />
                <span className="text-sm text-gray-700">Create & sell apps</span>
              </div>
              <div className="flex items-center gap-2">
                <MdTrendingUp className="text-blue-600" />
                <span className="text-sm text-gray-700">Start auctions</span>
              </div>
              <div className="flex items-center gap-2">
                <MdStar className="text-blue-600" />
                <span className="text-sm text-gray-700">Build portfolio</span>
              </div>
            </div>

            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              Upgrade to Creator
            </Button>
          </div>
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Upgrade to Creator"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            By becoming a creator, you'll gain access to powerful tools to showcase and monetize your coding projects.
          </p>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Creator Benefits:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Create and publish applications</li>
              <li>• Start auctions for your projects</li>
              <li>• Build a professional portfolio</li>
              <li>• Earn money from your creations</li>
              <li>• Access creator analytics</li>
            </ul>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tell us about your coding experience (optional)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Share your background, projects, or goals as a creator..."
              maxLength={500}
            />
            <div className="text-xs text-gray-500 mt-1">
              {reason.length}/500 characters
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleUpgradeToCreator}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                'Become a Creator'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}