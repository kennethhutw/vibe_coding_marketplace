'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { MainLayout } from '@/components/layout'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/common'
import { 
  ArrowLeft,
  Heart, 
  MessageSquare, 
  DollarSign, 
  Calendar,
  User,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface WishlistItem {
  _id: string
  title: string
  description: string
  requester: {
    _id: string
    username: string
    displayName: string
    avatar?: string
  }
  category: string
  budget?: {
    min: number
    max: number
    currency: string
  }
  deadline?: string
  requirements: string[]
  proposals: Array<{
    _id: string
    creator: {
      _id: string
      username: string
      displayName: string
      avatar?: string
    }
    proposal: string
    estimatedTime: string
    price: number
    status: 'pending' | 'accepted' | 'rejected'
    submittedAt: string
  }>
  votes: string[]
  status: 'open' | 'in_progress' | 'completed' | 'cancelled'
  selectedProposal?: string
  createdAt: string
  updatedAt: string
}

interface ProposalForm {
  proposal: string
  estimatedTime: string
  price: string
}

export default function WishlistDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  console.log("params ==============", params);
  const itemId = params.id as string

  const [item, setItem] = useState<WishlistItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [showProposalForm, setShowProposalForm] = useState(false)
  const [proposalForm, setProposalForm] = useState<ProposalForm>({
    proposal: '',
    estimatedTime: '',
    price: ''
  })

  useEffect(() => {
    fetchWishlistItem()
  }, [itemId])

  const fetchWishlistItem = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/wishlist/${itemId}`)
      const data = await response.json()

      if (data.success) {
        setItem(data.item)
      } else {
        toast.error('Failed to load wishlist item')
        router.push('/wishlist')
      }
    } catch (error) {
      toast.error('Failed to load wishlist item')
      console.error('Wishlist item fetch error:', error)
      router.push('/wishlist')
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async () => {
    if (!session) {
      toast.error('Please sign in to vote')
      router.push('/auth/signin')
      return
    }

    try {
      const response = await fetch(`/api/wishlist/${itemId}/vote`, {
        method: 'POST',
      })

      const data = await response.json()

      if (data.success) {
        fetchWishlistItem()
        toast.success('Vote recorded!')
      } else {
        toast.error(data.error?.message || 'Failed to vote')
      }
    } catch (error) {
      toast.error('Failed to vote')
      console.error('Vote error:', error)
    }
  }

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!session) {
      toast.error('Please sign in to submit a proposal')
      router.push('/auth/signin')
      return
    }

    try {
      const response = await fetch(`/api/wishlist/${itemId}/proposals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          proposal: proposalForm.proposal,
          estimatedTime: proposalForm.estimatedTime,
          price: parseFloat(proposalForm.price)
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Proposal submitted successfully!')
        setShowProposalForm(false)
        setProposalForm({ proposal: '', estimatedTime: '', price: '' })
        fetchWishlistItem()
      } else {
        toast.error(data.error?.message || 'Failed to submit proposal')
      }
    } catch (error) {
      toast.error('Failed to submit proposal')
      console.error('Submit proposal error:', error)
    }
  }

  const handleProposalAction = async (proposalId: string, action: 'accept' | 'reject') => {
    try {
      const response = await fetch(`/api/wishlist/${itemId}/proposals/${proposalId}/${action}`, {
        method: 'POST',
      })

      const data = await response.json()

      if (data.success) {
        toast.success(`Proposal ${action}ed successfully!`)
        fetchWishlistItem()
      } else {
        toast.error(data.error?.message || `Failed to ${action} proposal`)
      }
    } catch (error) {
      toast.error(`Failed to ${action} proposal`)
      console.error(`${action} proposal error:`, error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'open': return '開放中'
      case 'in_progress': return '進行中'
      case 'completed': return '已完成'
      case 'cancelled': return '已取消'
      default: return status
    }
  }

  const getProposalStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'accepted': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getProposalStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return '待審核'
      case 'accepted': return '已接受'
      case 'rejected': return '已拒絕'
      default: return status
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <LoadingSpinner size="lg" />
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!item) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">需求不存在</h2>
            <Button onClick={() => router.push('/wishlist')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回許願池
            </Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  const isRequester = session?.user?.id === item.requester._id
  const hasUserVoted = session && item.votes.includes(session.user.id)
  const userProposal = session ? item.proposals.find(p => p.creator._id === session.user.id) : null

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb 
            type="wishlist" 
            data={{ title: item.title }} 
          />
        </div>

        {/* Back Button */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/wishlist')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            返回許願池
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Item Header */}
            <Card className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
                    <Badge className={getStatusColor(item.status)}>
                      {getStatusLabel(item.status)}
                    </Badge>
                  </div>
                  <Badge variant="secondary" className="mb-4">
                    {item.category}
                  </Badge>
                </div>
                
                <button
                  onClick={handleVote}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    hasUserVoted
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <Heart className="w-5 h-5" />
                  {item.votes.length} 票
                </button>
              </div>

              {/* Requester Info */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                  {item.requester.avatar ? (
                    <img
                      src={item.requester.avatar}
                      alt={item.requester.displayName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{item.requester.displayName}</p>
                  <p className="text-sm text-gray-600">@{item.requester.username}</p>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">需求描述</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{item.description}</p>
              </div>

              {/* Requirements */}
              {item.requirements.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">具體需求</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {item.requirements.map((req, index) => (
                      <li key={index}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>

            {/* comments */}
            <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">建議 ({item.proposals.length})</h3>
                
                {session && !isRequester && !userProposal && item.status === 'open' && (
                  <Button onClick={() => setShowProposalForm(true)}>
                    提交提案
                  </Button>
                )}
              </div>

              {item.proposals.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">還沒有提案</p>
                  {session && !isRequester && item.status === 'open' && (
                    <Button
                      onClick={() => setShowProposalForm(true)}
                      className="mt-4"
                    >
                      成為第一個提案者
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {item.proposals.map((proposal) => (
                    <div
                      key={proposal._id}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            {proposal.creator.avatar ? (
                              <img
                                src={proposal.creator.avatar}
                                alt={proposal.creator.displayName}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <User className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {proposal.creator.displayName}
                            </p>
                            <p className="text-sm text-gray-600">
                              @{proposal.creator.username}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Badge className={getProposalStatusColor(proposal.status)}>
                            {getProposalStatusLabel(proposal.status)}
                          </Badge>
                          {isRequester && proposal.status === 'pending' && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleProposalAction(proposal._id, 'accept')}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleProposalAction(proposal._id, 'reject')}
                                className="border-red-300 text-red-600 hover:bg-red-50"
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="text-gray-700 mb-3">{proposal.proposal}</p>

                      <div className="flex gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          ${proposal.price.toLocaleString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {proposal.estimatedTime}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(proposal.submittedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Proposals */}
            <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">提案 ({item.proposals.length})</h3>
                
                {session && !isRequester && !userProposal && item.status === 'open' && (
                  <Button onClick={() => setShowProposalForm(true)}>
                    提交提案
                  </Button>
                )}
              </div>

              {item.proposals.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">還沒有提案</p>
                  {session && !isRequester && item.status === 'open' && (
                    <Button
                      onClick={() => setShowProposalForm(true)}
                      className="mt-4"
                    >
                      成為第一個提案者
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {item.proposals.map((proposal) => (
                    <div
                      key={proposal._id}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            {proposal.creator.avatar ? (
                              <img
                                src={proposal.creator.avatar}
                                alt={proposal.creator.displayName}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <User className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {proposal.creator.displayName}
                            </p>
                            <p className="text-sm text-gray-600">
                              @{proposal.creator.username}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Badge className={getProposalStatusColor(proposal.status)}>
                            {getProposalStatusLabel(proposal.status)}
                          </Badge>
                          {isRequester && proposal.status === 'pending' && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleProposalAction(proposal._id, 'accept')}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleProposalAction(proposal._id, 'reject')}
                                className="border-red-300 text-red-600 hover:bg-red-50"
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="text-gray-700 mb-3">{proposal.proposal}</p>

                      <div className="flex gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          ${proposal.price.toLocaleString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {proposal.estimatedTime}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(proposal.submittedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Project Info */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">項目資訊</h3>
              <div className="space-y-3 text-sm">
                {item.budget && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">預算範圍</span>
                    <span className="font-medium text-green-600">
                      ${item.budget.min.toLocaleString()} - ${item.budget.max.toLocaleString()}
                    </span>
                  </div>
                )}
                
                {item.deadline && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">期望完成</span>
                    <span>{new Date(item.deadline).toLocaleDateString()}</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-gray-600">提案數量</span>
                  <span className="font-medium">{item.proposals.length}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">支持票數</span>
                  <span className="font-medium">{item.votes.length}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">發布時間</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </Card>

            {/* Actions */}
            {session && !isRequester && item.status === 'open' && (
              <Card className="p-4">
                <h3 className="font-semibold mb-3">參與項目</h3>
                {userProposal ? (
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">您已提交提案</p>
                    <Badge className={getProposalStatusColor(userProposal.status)}>
                      {getProposalStatusLabel(userProposal.status)}
                    </Badge>
                  </div>
                ) : (
                  <Button
                    onClick={() => setShowProposalForm(true)}
                    className="w-full"
                  >
                    提交提案
                  </Button>
                )}
              </Card>
            )}
          </div>
        </div>

        {/* Proposal Form Modal */}
        <Modal
          isOpen={showProposalForm}
          onClose={() => setShowProposalForm(false)}
          title="提交提案"
        >
          <form onSubmit={handleSubmitProposal} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                提案內容 *
              </label>
              <textarea
                required
                rows={4}
                value={proposalForm.proposal}
                onChange={(e) => setProposalForm({ ...proposalForm, proposal: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="詳細描述您的解決方案和實施計劃"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                預估時間 *
              </label>
              <input
                type="text"
                required
                value={proposalForm.estimatedTime}
                onChange={(e) => setProposalForm({ ...proposalForm, estimatedTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="例如：2-3 週"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                報價 (USD) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={proposalForm.price}
                onChange={(e) => setProposalForm({ ...proposalForm, price: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="3000"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" className="flex-1">
                提交提案
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowProposalForm(false)}
              >
                取消
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </MainLayout>
  )
}