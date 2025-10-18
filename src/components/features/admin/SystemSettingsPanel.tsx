'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { SystemSettings } from '@/types'
import { 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  X,
  AlertTriangle,
  Filter,
  Eye,
  EyeOff
} from 'lucide-react'

interface SystemSettingsPanelProps {
  className?: string
}

interface SettingFormData {
  category: string
  key: string
  value: any
  description: string
  type: 'string' | 'number' | 'boolean' | 'object' | 'array'
  isPublic: boolean
}

export function SystemSettingsPanel({ className }: SystemSettingsPanelProps) {
  const [settings, setSettings] = useState<SystemSettings[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editingSetting, setEditingSetting] = useState<SystemSettings | null>(null)
  const [formData, setFormData] = useState<SettingFormData>({
    category: 'platform',
    key: '',
    value: '',
    description: '',
    type: 'string',
    isPublic: false
  })
  const [actionLoading, setActionLoading] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<string>('')

  useEffect(() => {
    fetchSettings()
  }, [categoryFilter])

  const fetchSettings = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (categoryFilter) params.append('category', categoryFilter)

      const response = await fetch(`/api/admin/settings?${params}`)
      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to fetch settings')
      }

      setSettings(data.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveSetting = async () => {
    try {
      setActionLoading(true)
      
      // Parse value based on type
      let parsedValue = formData.value
      switch (formData.type) {
        case 'number':
          parsedValue = parseFloat(formData.value)
          if (isNaN(parsedValue)) {
            throw new Error('Invalid number value')
          }
          break
        case 'boolean':
          parsedValue = formData.value === 'true' || formData.value === true
          break
        case 'object':
        case 'array':
          try {
            parsedValue = JSON.parse(formData.value)
          } catch {
            throw new Error('Invalid JSON format')
          }
          break
      }

      const url = editingSetting 
        ? `/api/admin/settings/${editingSetting._id}`
        : '/api/admin/settings'
      
      const method = editingSetting ? 'PATCH' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          value: parsedValue
        })
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to save setting')
      }

      // Update local state
      if (editingSetting) {
        setSettings(prev => prev.map(setting => 
          setting._id === editingSetting._id ? data.data : setting
        ))
      } else {
        setSettings(prev => [...prev, data.data])
      }

      setShowModal(false)
      setEditingSetting(null)
      resetForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteSetting = async (settingId: string) => {
    if (!confirm('確定要刪除這個設定嗎？此操作無法撤銷。')) {
      return
    }

    try {
      setActionLoading(true)
      const response = await fetch(`/api/admin/settings/${settingId}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to delete setting')
      }

      setSettings(prev => prev.filter(setting => setting._id.toString() !== settingId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setActionLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      category: 'platform',
      key: '',
      value: '',
      description: '',
      type: 'string',
      isPublic: false
    })
  }

  const openEditModal = (setting: SystemSettings) => {
    setEditingSetting(setting)
    setFormData({
      category: setting.category,
      key: setting.key,
      value: setting.type === 'object' || setting.type === 'array' 
        ? JSON.stringify(setting.value, null, 2)
        : setting.value.toString(),
      description: setting.description,
      type: setting.type,
      isPublic: setting.isPublic
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingSetting(null)
    resetForm()
    setShowModal(true)
  }

  const getCategoryBadge = (category: string) => {
    const colors = {
      platform: 'bg-blue-100 text-blue-800',
      payment: 'bg-green-100 text-green-800',
      moderation: 'bg-orange-100 text-orange-800',
      notification: 'bg-purple-100 text-purple-800'
    }
    
    const labels = {
      platform: '平台',
      payment: '支付',
      moderation: '審核',
      notification: '通知'
    }

    return (
      <Badge variant="secondary" className={colors[category as keyof typeof colors]}>
        {labels[category as keyof typeof labels] || category}
      </Badge>
    )
  }

  const getTypeBadge = (type: string) => {
    const colors = {
      string: 'bg-gray-100 text-gray-800',
      number: 'bg-blue-100 text-blue-800',
      boolean: 'bg-green-100 text-green-800',
      object: 'bg-purple-100 text-purple-800',
      array: 'bg-orange-100 text-orange-800'
    }

    return (
      <Badge variant="outline" className={colors[type as keyof typeof colors]}>
        {type}
      </Badge>
    )
  }

  const formatValue = (value: any, type: string) => {
    switch (type) {
      case 'boolean':
        return value ? '是' : '否'
      case 'object':
      case 'array':
        return JSON.stringify(value)
      default:
        return value.toString()
    }
  }

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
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
          <h1 className="text-2xl font-bold text-gray-900">系統設定</h1>
          <p className="text-gray-600">管理平台配置和參數</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4 mr-2" />
          新增設定
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-gray-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">所有分類</option>
            <option value="platform">平台</option>
            <option value="payment">支付</option>
            <option value="moderation">審核</option>
            <option value="notification">通知</option>
          </select>
        </div>
      </Card>

      {/* Settings List */}
      <div className="space-y-4">
        {settings.map((setting) => (
          <Card key={setting._id.toString()} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{setting.key}</h3>
                  {getCategoryBadge(setting.category)}
                  {getTypeBadge(setting.type)}
                  {setting.isPublic ? (
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      <Eye className="h-3 w-3 mr-1" />
                      公開
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-gray-600">
                      <EyeOff className="h-3 w-3 mr-1" />
                      私有
                    </Badge>
                  )}
                </div>
                
                <p className="text-gray-600 mb-3">{setting.description}</p>
                
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 mb-1">當前值:</p>
                  <code className="text-sm text-gray-900 break-all">
                    {formatValue(setting.value, setting.type)}
                  </code>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-gray-500 mt-3">
                  <span>更新者: {(setting.updatedBy as any)?.username || 'Unknown'}</span>
                  <span>更新時間: {new Date(setting.updatedAt).toLocaleString('zh-TW')}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEditModal(setting)}
                  disabled={actionLoading}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  編輯
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 border-red-600 hover:bg-red-50"
                  onClick={() => handleDeleteSetting(setting._id.toString())}
                  disabled={actionLoading}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  刪除
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Setting Form Modal */}
      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false)
            setEditingSetting(null)
            resetForm()
          }}
          title={editingSetting ? '編輯設定' : '新增設定'}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  分類
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={!!editingSetting}
                >
                  <option value="platform">平台</option>
                  <option value="payment">支付</option>
                  <option value="moderation">審核</option>
                  <option value="notification">通知</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  類型
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="string">字串</option>
                  <option value="number">數字</option>
                  <option value="boolean">布林值</option>
                  <option value="object">物件</option>
                  <option value="array">陣列</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                設定鍵名
              </label>
              <input
                type="text"
                value={formData.key}
                onChange={(e) => setFormData(prev => ({ ...prev, key: e.target.value }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="例如: max_upload_size"
                disabled={!!editingSetting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                描述
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={2}
                placeholder="設定的用途和說明"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                值
              </label>
              {formData.type === 'boolean' ? (
                <select
                  value={formData.value.toString()}
                  onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="true">是</option>
                  <option value="false">否</option>
                </select>
              ) : formData.type === 'object' || formData.type === 'array' ? (
                <textarea
                  value={formData.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  rows={4}
                  placeholder={formData.type === 'object' ? '{"key": "value"}' : '["item1", "item2"]'}
                />
              ) : (
                <input
                  type={formData.type === 'number' ? 'number' : 'text'}
                  value={formData.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="設定值"
                />
              )}
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isPublic"
                checked={formData.isPublic}
                onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isPublic" className="ml-2 block text-sm text-gray-700">
                公開設定（允許前端訪問）
              </label>
            </div>

            <div className="flex items-center space-x-3 pt-4 border-t">
              <Button
                onClick={handleSaveSetting}
                disabled={actionLoading || !formData.key || !formData.description}
                className="flex-1"
              >
                <Save className="h-4 w-4 mr-2" />
                {editingSetting ? '更新' : '創建'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowModal(false)
                  setEditingSetting(null)
                  resetForm()
                }}
                className="flex-1"
              >
                <X className="h-4 w-4 mr-2" />
                取消
              </Button>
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