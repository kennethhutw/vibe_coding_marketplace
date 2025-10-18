'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { ContentModerationItem } from '@/types'
import { 
  CheckCircle, 
  XCircle, 
  Flag, 
  Clock, 
  User, 
  Calendar,
  AlertTriangle,
  MessageSquare,
  Filter
} from 'lucide-react'

interface ContentModerationPanelProps {
  className?: string
}

interface ModerationFilters {
  status?: string
  type?: string
  priority?: string
}

export function ContentModerationPanel({ className }: ContentModerationPanelProps) {
  const [items, setItems] = useState<ContentModerationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedItem, setSelectedItem] = useState<ContentModerationItem | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [filters, setFilters] = useState<ModerationFilters>({})
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  })

  useEffect(() => {
    fetchItems()
  }, [filters, pagination.page])

  const fetchItems = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...filters
      })

      const response = await fetch(`/api/admin/moderation?${params}`)
      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to fetch items')
      }

      setItems(data.data.items)
      setPagination(prev => ({
        ...prev,
        total: data.data.pagination.total,
        pages: data.data.pagination.pages
      }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (itemId: string, action: 'approve' | 'reject' | 'flag', reason?: string) => {
    try {
      setActionLoading(true)
      const response = await fetch(`/api/admin/moderation/${itemId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, reason })
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to update item')
      }

      // Update local state
      setItems(prev => prev.map(item => 
        item._id === itemId ? { ...item, ...data.data } : item
      ))

      setShowModal(false)
      setSelectedItem(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setActionLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />待審核</Badge>
      case 'approved':
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />已批准</Badge>
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />已拒絕</Badge>
      case 'flagged':
        return <Badge variant="destructive"><Flag className="h-3 w-3 mr-1" />已標記</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <Badge variant="destructive">緊急</Badge>
      case 'high':
        return <Badge variant="destructive" className="bg-orange-100 text-orange-800">高</Badge>
      case 'medium':
        return <Badge variant="secondary">中</Badge>
      case 'low':
        return <Badge variant="secondary" className="bg-gray-100 text-gray-600">低</Badge>
      default:
        return <Badge variant="secondary">{priority}</Badge>
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'app': return '應用程式'
      case 'auction': return '拍賣'
      case 'review': return '評價'
      case 'user_report': return '用戶舉報'
      default: return type
    }
  }

  if (loading && items.length === 0) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="flex space-x-2">
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                  <div className="h-6 bg-gray-200 rounded w-12"></div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">內容審核</h1>
          <p className="text-gray-600">管理待審核的內容和用戶舉報</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-gray-400" />
          <select
            value={filters.status || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value || undefined }))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">所有狀態</option>
            <option value="pending">待審核</option>
            <option value="approved">已批准</option>
            <option value="rejected">已拒絕</option>
            <option value="flagged">已標記</option>
          </select>
          <select
            value={filters.type || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value || undefined }))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">所有類型</option>
            <option value="app">應用程式</option>
            <option value="auction">拍賣</option>
            <option value="review">評價</option>
            <option value="user_report">用戶舉報</option>
          </select>
          <select
            value={filters.priority || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value || undefined }))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">所有優先級</option>
            <option value="urgent">緊急</option>
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
        </div>
      </Card>

      {/* Items List */}
      <div className="space-y-4">
        {items.map((item) => (
          <Card key={item._id.toString()} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
                  {getStatusBadge(item.status)}
                  {getPriorityBadge(item.priority)}
                  <Badge variant="outline">{getTypeLabel(item.type)}</Badge>
                </div>
                
                <p className="text-gray-600 mb-4 line-clamp-2">{item.description}</p>
                
                <div className="flex items-center space-x-6 text-sm text-gray-500">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-1" />
                    提交者: {(item.submittedBy as any)?.username || 'Unknown'}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {new Date(item.createdAt).toLocaleDateString('zh-TW')}
                  </div>
                  {item.flags && item.flags.length > 0 && (
                    <div className="flex items-center">
                      <Flag className="h-4 w-4 mr-1 text-red-500" />
                      {item.flags.length} 個舉報
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                {item.status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-green-600 border-green-600 hover:bg-green-50"
                      onClick={() => handleAction(item._id.toString(), 'approve')}
                      disabled={actionLoading}
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      批准
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 border-red-600 hover:bg-red-50"
                      onClick={() => {
                        setSelectedItem(item)
                        setShowModal(true)
                      }}
                      disabled={actionLoading}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      拒絕
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedItem(item)
                    setShowModal(true)
                  }}
                >
                  <MessageSquare className="h-4 w-4 mr-1" />
                  詳情
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page === 1}
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
          >
            上一頁
          </Button>
          <span className="text-sm text-gray-600">
            第 {pagination.page} 頁，共 {pagination.pages} 頁
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page === pagination.pages}
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
          >
            下一頁
          </Button>
        </div>
      )}

      {/* Detail Modal */}
      {showModal && selectedItem && (
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false)
            setSelectedItem(null)
          }}
          title="內容審核詳情"
        >
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">{selectedItem.title}</h3>
              <p className="text-gray-600">{selectedItem.description}</p>
            </div>
            
            <div className="flex items-center space-x-4">
              {getStatusBadge(selectedItem.status)}
              {getPriorityBadge(selectedItem.priority)}
              <Badge variant="outline">{getTypeLabel(selectedItem.type)}</Badge>
            </div>

            {selectedItem.flags && selectedItem.flags.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">舉報記錄</h4>
                <div className="space-y-2">
                  {selectedItem.flags.map((flag, index) => (
                    <div key={index} className="p-3 bg-red-50 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <Badge variant="destructive" className="text-xs">{flag.type}</Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(flag.reportedAt).toLocaleDateString('zh-TW')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{flag.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedItem.status === 'pending' && (
              <div className="flex items-center space-x-2 pt-4 border-t">
                <Button
                  className="flex-1"
                  onClick={() => handleAction(selectedItem._id.toString(), 'approve')}
                  disabled={actionLoading}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  批准
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => {
                    const reason = prompt('請輸入拒絕原因:')
                    if (reason) {
                      handleAction(selectedItem._id.toString(), 'reject', reason)
                    }
                  }}
                  disabled={actionLoading}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  拒絕
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <div className="flex items-center">
            <AlertTriangle className="h-4 w-4 mr-2" />
            {error}
          </div>
        </div>
      )}
    </div>
  )
}