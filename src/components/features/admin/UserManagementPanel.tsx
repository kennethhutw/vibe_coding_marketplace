'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { UserManagement } from '@/types'
import { 
  User, 
  Mail, 
  Calendar, 
  Shield, 
  Ban, 
  CheckCircle,
  AlertTriangle,
  Search,
  Filter,
  MoreHorizontal,
  Crown,
  UserCheck
} from 'lucide-react'

interface UserManagementPanelProps {
  className?: string
}

interface UserFilters {
  search?: string
  role?: string
  status?: string
}

export function UserManagementPanel({ className }: UserManagementPanelProps) {
  const [users, setUsers] = useState<UserManagement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<UserManagement | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [filters, setFilters] = useState<UserFilters>({})
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  })

  useEffect(() => {
    fetchUsers()
  }, [filters, pagination.page])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...filters
      })

      const response = await fetch(`/api/admin/users?${params}`)
      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to fetch users')
      }

      setUsers(data.data.users)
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

  const handleUserAction = async (userId: string, action: string, reason?: string) => {
    try {
      setActionLoading(true)
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, reason })
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to update user')
      }

      // Update local state
      setUsers(prev => prev.map(userMgmt => 
        userMgmt.user._id === userId 
          ? { ...userMgmt, user: { ...userMgmt.user, ...data.data } }
          : userMgmt
      ))

      setShowModal(false)
      setSelectedUser(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setActionLoading(false)
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="destructive"><Crown className="h-3 w-3 mr-1" />管理員</Badge>
      case 'creator':
        return <Badge variant="default" className="bg-blue-100 text-blue-800"><UserCheck className="h-3 w-3 mr-1" />創作者</Badge>
      case 'user':
        return <Badge variant="secondary"><User className="h-3 w-3 mr-1" />用戶</Badge>
      default:
        return <Badge variant="secondary">{role}</Badge>
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />正常</Badge>
      case 'suspended':
        return <Badge variant="destructive"><Ban className="h-3 w-3 mr-1" />停權</Badge>
      case 'banned':
        return <Badge variant="destructive"><Ban className="h-3 w-3 mr-1" />封禁</Badge>
      case 'under_review':
        return <Badge variant="secondary"><AlertTriangle className="h-3 w-3 mr-1" />審核中</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  if (loading && users.length === 0) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse">
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  </div>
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
          <h1 className="text-2xl font-bold text-gray-900">用戶管理</h1>
          <p className="text-gray-600">管理平台用戶和權限</p>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜尋用戶名、郵箱或顯示名稱..."
              value={filters.search || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value || undefined }))}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <Filter className="h-5 w-5 text-gray-400" />
          <select
            value={filters.role || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, role: e.target.value || undefined }))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">所有角色</option>
            <option value="user">用戶</option>
            <option value="creator">創作者</option>
            <option value="admin">管理員</option>
          </select>
          <select
            value={filters.status || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value || undefined }))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">所有狀態</option>
            <option value="active">正常</option>
            <option value="suspended">停權</option>
            <option value="banned">封禁</option>
            <option value="under_review">審核中</option>
          </select>
        </div>
      </Card>

      {/* Users List */}
      <div className="space-y-4">
        {users.map((userMgmt) => (
          <Card key={userMgmt.user._id.toString()} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 bg-gray-200 rounded-full flex items-center justify-center">
                  {userMgmt.user.avatar ? (
                    <img 
                      src={userMgmt.user.avatar} 
                      alt={userMgmt.user.displayName}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 text-gray-400" />
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {userMgmt.user.displayName}
                    </h3>
                    {getRoleBadge(userMgmt.user.role)}
                    {getStatusBadge(userMgmt.accountStatus)}
                  </div>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-500">
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 mr-1" />
                      {userMgmt.user.email}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      加入於 {new Date(userMgmt.user.createdAt).toLocaleDateString('zh-TW')}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-600 mt-2">
                    <span>應用程式: {userMgmt.stats.totalApps}</span>
                    <span>競標: {userMgmt.stats.totalBids}</span>
                    <span>得標: {userMgmt.stats.totalWins}</span>
                    <span>總支出: ${userMgmt.stats.totalSpent.toLocaleString()}</span>
                    <span>總收入: ${userMgmt.stats.totalEarned.toLocaleString()}</span>
                    {userMgmt.stats.disputeCount > 0 && (
                      <span className="text-red-600">糾紛: {userMgmt.stats.disputeCount}</span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedUser(userMgmt)
                    setShowModal(true)
                  }}
                >
                  <MoreHorizontal className="h-4 w-4" />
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

      {/* User Detail Modal */}
      {showModal && selectedUser && (
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false)
            setSelectedUser(null)
          }}
          title="用戶管理"
        >
          <div className="space-y-6">
            {/* User Info */}
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 bg-gray-200 rounded-full flex items-center justify-center">
                {selectedUser.user.avatar ? (
                  <img 
                    src={selectedUser.user.avatar} 
                    alt={selectedUser.user.displayName}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8 text-gray-400" />
                )}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {selectedUser.user.displayName}
                </h3>
                <p className="text-gray-600">@{selectedUser.user.username}</p>
                <p className="text-gray-600">{selectedUser.user.email}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">活動統計</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>應用程式:</span>
                    <span>{selectedUser.stats.totalApps}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>競標次數:</span>
                    <span>{selectedUser.stats.totalBids}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>得標次數:</span>
                    <span>{selectedUser.stats.totalWins}</span>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">財務統計</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>總支出:</span>
                    <span>${selectedUser.stats.totalSpent.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>總收入:</span>
                    <span>${selectedUser.stats.totalEarned.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>糾紛數:</span>
                    <span className={selectedUser.stats.disputeCount > 0 ? 'text-red-600' : ''}>
                      {selectedUser.stats.disputeCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t">
              <h4 className="font-medium text-gray-900">管理操作</h4>
              <div className="grid grid-cols-2 gap-3">
                {selectedUser.user.role === 'user' && (
                  <Button
                    variant="outline"
                    onClick={() => handleUserAction(selectedUser.user._id.toString(), 'promote')}
                    disabled={actionLoading}
                  >
                    <Crown className="h-4 w-4 mr-2" />
                    升級為創作者
                  </Button>
                )}
                {selectedUser.user.role === 'creator' && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => handleUserAction(selectedUser.user._id.toString(), 'promote')}
                      disabled={actionLoading}
                    >
                      <Crown className="h-4 w-4 mr-2" />
                      升級為管理員
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleUserAction(selectedUser.user._id.toString(), 'demote')}
                      disabled={actionLoading}
                    >
                      <User className="h-4 w-4 mr-2" />
                      降級為用戶
                    </Button>
                  </>
                )}
                {selectedUser.accountStatus === 'active' && (
                  <Button
                    variant="destructive"
                    onClick={() => {
                      const reason = prompt('請輸入停權原因:')
                      if (reason) {
                        handleUserAction(selectedUser.user._id.toString(), 'suspend', reason)
                      }
                    }}
                    disabled={actionLoading}
                  >
                    <Ban className="h-4 w-4 mr-2" />
                    停權用戶
                  </Button>
                )}
                {selectedUser.accountStatus === 'suspended' && (
                  <Button
                    variant="outline"
                    className="text-green-600 border-green-600 hover:bg-green-50"
                    onClick={() => handleUserAction(selectedUser.user._id.toString(), 'activate')}
                    disabled={actionLoading}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    恢復正常
                  </Button>
                )}
              </div>
            </div>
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