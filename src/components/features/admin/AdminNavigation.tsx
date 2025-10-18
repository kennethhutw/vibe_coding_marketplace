'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { 
  LayoutDashboard, 
  Users, 
  MessageSquare, 
  Settings, 
  BarChart3,
  Shield,
  Home
} from 'lucide-react'

const navigationItems = [
  {
    name: '儀表板',
    href: '/admin',
    icon: LayoutDashboard,
    exact: true
  },
  {
    name: '內容審核',
    href: '/admin/moderation',
    icon: MessageSquare
  },
  {
    name: '用戶管理',
    href: '/admin/users',
    icon: Users
  },
  {
    name: '數據分析',
    href: '/admin/analytics',
    icon: BarChart3
  },
  {
    name: '系統設定',
    href: '/admin/settings',
    icon: Settings
  }
]

export function AdminNavigation() {
  const pathname = usePathname()

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">管理員面板</h2>
            <p className="text-sm text-gray-600">Vibe Coding Platform</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon
            const isActive = item.exact 
              ? pathname === item.href
              : pathname.startsWith(item.href)

            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <Link
          href="/"
          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <Home className="h-5 w-5" />
          <span>返回首頁</span>
        </Link>
      </div>
    </div>
  )
}