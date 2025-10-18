'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  Mail, 
  Smartphone,
  Eye,
  EyeOff,
  Save,
  RefreshCw
} from 'lucide-react'

interface UserPreferences {
  notifications: {
    email: boolean
    push: boolean
    marketing: boolean
    auctionUpdates: boolean
    bidOutbid: boolean
    auctionWon: boolean
    watchlistAlerts: boolean
    priceChanges: boolean
    newMessages: boolean
    systemUpdates: boolean
  }
  privacy: {
    showEmail: boolean
    showStats: boolean
    showBidHistory: boolean
    showWonProjects: boolean
    allowDirectMessages: boolean
    profileVisibility: 'public' | 'private' | 'friends'
  }
  display: {
    theme: 'light' | 'dark' | 'system'
    language: 'zh-TW' | 'en-US'
    currency: 'USD' | 'TWD'
    timezone: string
    itemsPerPage: number
    compactView: boolean
  }
  account: {
    twoFactorEnabled: boolean
    loginNotifications: boolean
    sessionTimeout: number
    autoLogout: boolean
  }
}

export function UserPreferences() {
  const { data: session, update } = useSession()
  const [preferences, setPreferences] = useState<UserPreferences | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeSection, setActiveSection] = useState<'notifications' | 'privacy' | 'display' | 'account'>('notifications')

  useEffect(() => {
    fetchPreferences()
  }, [])

  const fetchPreferences = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/user/preferences')
      if (response.ok) {
        const data = await response.json()
        setPreferences(data.preferences)
      }
    } catch (error) {
      console.error('Failed to fetch preferences:', error)
    } finally {
      setLoading(false)
    }
  }

  const savePreferences = async () => {
    if (!preferences) return

    try {
      setSaving(true)
      const response = await fetch('/api/user/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(preferences)
      })
      
      if (response.ok) {
        // Update session if display preferences changed
        await update()
        // Show success message
        console.log('Preferences saved successfully')
      }
    } catch (error) {
      console.error('Failed to save preferences:', error)
    } finally {
      setSaving(false)
    }
  }

  const updatePreference = (section: keyof UserPreferences, key: string, value: any) => {
    if (!preferences) return
    
    setPreferences(prev => ({
      ...prev!,
      [section]: {
        ...prev![section],
        [key]: value
      }
    }))
  }

  const resetToDefaults = async () => {
    try {
      const response = await fetch('/api/user/preferences/reset', {
        method: 'POST'
      })
      
      if (response.ok) {
        await fetchPreferences()
      }
    } catch (error) {
      console.error('Failed to reset preferences:', error)
    }
  }

  const sections = [
    { id: 'notifications', label: '通知設定', icon: Bell },
    { id: 'privacy', label: '隱私設定', icon: Shield },
    { id: 'display', label: '顯示設定', icon: Palette },
    { id: 'account', label: '帳戶安全', icon: Globe },
  ] as const

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!preferences) {
    return (
      <Card className="p-8 text-center">
        <p className="text-gray-500">無法載入偏好設定</p>
      </Card>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">偏好設定</h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={resetToDefaults}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            重置為預設值
          </Button>
          <Button
            onClick={savePreferences}
            disabled={saving}
            className="flex items-center gap-2"
          >
            {saving ? (
              <LoadingSpinner size="sm" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            儲存設定
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Section Navigation */}
        <div className="lg:col-span-1">
          <Card className="p-4">
            <nav className="space-y-2">
              {sections.map((section) => {
                const Icon = section.icon
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id as any)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                      activeSection === section.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {section.label}
                  </button>
                )
              })}
            </nav>
          </Card>
        </div>

        {/* Section Content */}
        <div className="lg:col-span-3">
          <Card className="p-6">
            {activeSection === 'notifications' && (
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  通知設定
                </h3>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      電子郵件通知
                    </h4>
                    <div className="space-y-3 ml-6">
                      {Object.entries({
                        email: '接收電子郵件通知',
                        marketing: '接收行銷郵件',
                        auctionUpdates: '拍賣更新通知',
                        bidOutbid: '競標被超越通知',
                        auctionWon: '得標通知',
                        watchlistAlerts: '追蹤清單提醒',
                        priceChanges: '價格變動通知',
                        newMessages: '新訊息通知',
                        systemUpdates: '系統更新通知'
                      }).map(([key, label]) => (
                        <label key={key} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={preferences.notifications[key as keyof typeof preferences.notifications]}
                            onChange={(e) => updatePreference('notifications', key, e.target.checked)}
                            className="rounded"
                          />
                          <span className="text-sm">{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Smartphone className="h-4 w-4" />
                      推播通知
                    </h4>
                    <div className="ml-6">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={preferences.notifications.push}
                          onChange={(e) => updatePreference('notifications', 'push', e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">啟用推播通知</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'privacy' && (
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  隱私設定
                </h3>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-3">個人資料可見性</h4>
                    <div className="space-y-3">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={preferences.privacy.showEmail}
                          onChange={(e) => updatePreference('privacy', 'showEmail', e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">顯示電子郵件地址</span>
                      </label>
                      
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={preferences.privacy.showStats}
                          onChange={(e) => updatePreference('privacy', 'showStats', e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">顯示統計數據</span>
                      </label>
                      
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={preferences.privacy.showBidHistory}
                          onChange={(e) => updatePreference('privacy', 'showBidHistory', e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">顯示競標歷史</span>
                      </label>
                      
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={preferences.privacy.showWonProjects}
                          onChange={(e) => updatePreference('privacy', 'showWonProjects', e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">顯示得標專案</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">互動設定</h4>
                    <div className="space-y-3">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={preferences.privacy.allowDirectMessages}
                          onChange={(e) => updatePreference('privacy', 'allowDirectMessages', e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">允許其他用戶發送私訊</span>
                      </label>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">個人檔案可見性</label>
                        <select
                          value={preferences.privacy.profileVisibility}
                          onChange={(e) => updatePreference('privacy', 'profileVisibility', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        >
                          <option value="public">公開</option>
                          <option value="private">私人</option>
                          <option value="friends">僅朋友</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'display' && (
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  顯示設定
                </h3>
                
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">主題</label>
                      <select
                        value={preferences.display.theme}
                        onChange={(e) => updatePreference('display', 'theme', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="light">淺色</option>
                        <option value="dark">深色</option>
                        <option value="system">跟隨系統</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">語言</label>
                      <select
                        value={preferences.display.language}
                        onChange={(e) => updatePreference('display', 'language', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="zh-TW">繁體中文</option>
                        <option value="en-US">English</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">貨幣</label>
                      <select
                        value={preferences.display.currency}
                        onChange={(e) => updatePreference('display', 'currency', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="USD">美元 (USD)</option>
                        <option value="TWD">新台幣 (TWD)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">每頁顯示項目數</label>
                      <select
                        value={preferences.display.itemsPerPage}
                        onChange={(e) => updatePreference('display', 'itemsPerPage', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={preferences.display.compactView}
                        onChange={(e) => updatePreference('display', 'compactView', e.target.checked)}
                        className="rounded"
                      />
                      <span className="text-sm">使用緊湊視圖</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'account' && (
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  帳戶安全
                </h3>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-3">雙重驗證</h4>
                    <div className="space-y-3">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={preferences.account.twoFactorEnabled}
                          onChange={(e) => updatePreference('account', 'twoFactorEnabled', e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">啟用雙重驗證</span>
                      </label>
                      
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={preferences.account.loginNotifications}
                          onChange={(e) => updatePreference('account', 'loginNotifications', e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">登入通知</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">會話管理</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium mb-2">會話逾時 (分鐘)</label>
                        <select
                          value={preferences.account.sessionTimeout}
                          onChange={(e) => updatePreference('account', 'sessionTimeout', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        >
                          <option value={30}>30 分鐘</option>
                          <option value={60}>1 小時</option>
                          <option value={240}>4 小時</option>
                          <option value={480}>8 小時</option>
                          <option value={1440}>24 小時</option>
                        </select>
                      </div>
                      
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={preferences.account.autoLogout}
                          onChange={(e) => updatePreference('account', 'autoLogout', e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">閒置時自動登出</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}