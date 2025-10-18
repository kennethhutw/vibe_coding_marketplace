'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { MainLayout } from '@/components/layout'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/common'
import { 
  Plus, 
  Heart, 
  MessageSquare, 
  DollarSign, 
  Calendar,
  Users,
  TrendingUp,
  Filter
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

interface CreateWishlistForm {
  title: string
  description: string
  category: string
  budgetMin: string
  budgetMax: string
  deadline: string
  requirements: string
}

export default function WishlistPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    sortBy: 'newest'
  })
  const [formData, setFormData] = useState<CreateWishlistForm>({
    title: '',
    description: '',
    category: '',
    budgetMin: '',
    budgetMax: '',
    deadline: '',
    requirements: ''
  })

  const categories = [
    'Web Development',
    'Mobile Apps',
    'Desktop Software',
    'Games',
    'Productivity',
    'E-commerce',
    'Education',
    'Healthcare',
    'Finance',
    'Other'
  ]

  useEffect(() => {
    fetchWishlistItems()
  }, [filters])

  const fetchWishlistItems = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.status !== 'all') params.append('status', filters.status)
      if (filters.category !== 'all') params.append('category', filters.category)
      params.append('sortBy', filters.sortBy)

      const response = await fetch(`/api/wishlist?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setWishlistItems(data.items)
      } else {
        toast.error('Failed to load wishlist items')
      }
    } catch (error) {
      toast.error('Failed to load wishlist items')
      console.error('Wishlist fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateWishlist = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!session) {
      toast.error('Please sign in to create a wishlist item')
      router.push('/auth/signin')
      return
    }

    try {
      const requirements = formData.requirements
        .split('\n')
        .map(req => req.trim())
        .filter(req => req.length > 0)

      const submitData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        budget: formData.budgetMin && formData.budgetMax ? {
          min: parseFloat(formData.budgetMin),
          max: parseFloat(formData.budgetMax),
          currency: 'USD'
        } : undefined,
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : undefined,
        requirements
      }

      const response = await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Wishlist item created successfully!')
        setShowCreateForm(false)
        setFormData({
          title: '',
          description: '',
          category: '',
          budgetMin: '',
          budgetMax: '',
          deadline: '',
          requirements: ''
        })
        fetchWishlistItems()
      } else {
        toast.error(data.error?.message || 'Failed to create wishlist item')
      }
    } catch (error) {
      toast.error('Failed to create wishlist item')
      console.error('Create wishlist error:', error)
    }
  }

  const handleVote = async (itemId: string) => {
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
        fetchWishlistItems()
        toast.success('Vote recorded!')
      } else {
        toast.error(data.error?.message || 'Failed to vote')
      }
    } catch (error) {
      toast.error('Failed to vote')
      console.error('Vote error:', error)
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

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb type="wishlist" />
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">許願池</h1>
            <p className="text-gray-600">
              發布您的開發需求，讓創作者為您提供解決方案
            </p>
          </div>
          
          <Button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            發布需求
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6 p-4 bg-white rounded-lg border">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">篩選:</span>
          </div>
          
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="all">所有狀態</option>
            <option value="open">開放中</option>
            <option value="in_progress">進行中</option>
            <option value="completed">已完成</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="all">所有類別</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="newest">最新發布</option>
            <option value="votes">最多投票</option>
            <option value="proposals">最多提案</option>
            <option value="budget">預算最高</option>
          </select>
        </div>

        {/* Wishlist Items */}
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <MessageSquare className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">沒有找到需求</h3>
            <p className="text-gray-600 mb-4">
              成為第一個發布開發需求的人吧！
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              發布需求
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {wishlistItems.map((item) => (
              <Card key={item._id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      <Badge className={getStatusColor(item.status)}>
                        {getStatusLabel(item.status)}
                      </Badge>
                    </div>
                    <Badge variant="secondary" className="mb-2">
                      {item.category}
                    </Badge>
                  </div>
                  
                  <button
                    onClick={() => handleVote(item._id)}
                    className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm transition-colors ${
                      session && item.votes.includes(session.user.id)
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600'
                    }`}
                  >
                    <Heart className="w-4 h-4" />
                    {item.votes.length}
                  </button>
                </div>

                <p className="text-gray-700 mb-4 line-clamp-3">
                  {item.description}
                </p>

                <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                  {item.budget && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      ${item.budget.min.toLocaleString()} - ${item.budget.max.toLocaleString()}
                    </div>
                  )}
                  
                  {item.deadline && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(item.deadline).toLocaleDateString()}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    {item.proposals.length} 提案
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      {item.requester.avatar ? (
                        <img
                          src={item.requester.avatar}
                          alt={item.requester.displayName}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-medium">
                          {item.requester.displayName.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-gray-600">
                      {item.requester.displayName}
                    </span>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/wishlist/${item._id}`)}
                  >
                    查看詳情
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Create Wishlist Modal */}
        <Modal
          isOpen={showCreateForm}
          onClose={() => setShowCreateForm(false)}
          title="發布開發需求"
        >
          <form onSubmit={handleCreateWishlist} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                需求標題 *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="簡潔描述您的需求"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                詳細描述 *
              </label>
              <textarea
                required
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="詳細描述您的需求和期望"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                類別 *
              </label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">選擇類別</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  最低預算 (USD)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.budgetMin}
                  onChange={(e) => setFormData({ ...formData, budgetMin: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  最高預算 (USD)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.budgetMax}
                  onChange={(e) => setFormData({ ...formData, budgetMax: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="5000"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                期望完成日期
              </label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                具體需求 (每行一個)
              </label>
              <textarea
                rows={4}
                value={formData.requirements}
                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="響應式設計&#10;用戶認證系統&#10;支付整合&#10;管理後台"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" className="flex-1">
                發布需求
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreateForm(false)}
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