'use client'

import { Header } from '@/components/layout/Header'
import { RealTimeCommunicationProvider } from '@/components/providers/RealTimeCommunicationProvider'

export default function TestHeaderPage() {
  return (
    <RealTimeCommunicationProvider>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Header 組件測試</h1>
            
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h2 className="text-xl font-semibold mb-4">功能說明</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-900">未登入狀態</h3>
                  <p className="text-gray-600">顯示登入和註冊按鈕</p>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-900">已登入狀態</h3>
                  <p className="text-gray-600">顯示用戶頭像、通知中心和下拉選單，包含：</p>
                  <ul className="list-disc list-inside ml-4 text-gray-600">
                    <li>儀表板</li>
                    <li>個人資料</li>
                    <li>設定</li>
                    <li>創作者中心（創作者角色）</li>
                    <li>管理後台（管理員角色）</li>
                    <li>登出</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-900">實時通知</h3>
                  <p className="text-gray-600">整合了通知中心，顯示未讀通知數量和通知列表</p>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-900">響應式設計</h3>
                  <p className="text-gray-600">支援桌面和移動端，移動端有專門的選單</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">測試說明</h2>
              <div className="space-y-2 text-gray-600">
                <p>1. 如果您已登入，應該看到用戶頭像和下拉選單</p>
                <p>2. 點擊頭像可以打開用戶選單</p>
                <p>3. 通知圖示會顯示未讀通知數量</p>
                <p>4. 在移動端，選單會收合到漢堡選單中</p>
                <p>5. 搜尋功能在桌面和移動端都可用</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RealTimeCommunicationProvider>
  )
}