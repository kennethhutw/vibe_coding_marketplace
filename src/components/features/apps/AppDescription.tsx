'use client'

import { useState } from 'react'

interface AppDescriptionProps {
  description: string
  features: string[]
}

export function AppDescription({ description, features }: AppDescriptionProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  
  // Check if description is long enough to need expansion
  const isLongDescription = description.length > 500
  const displayDescription = isExpanded || !isLongDescription 
    ? description 
    : description.substring(0, 500) + '...'

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">應用程式介紹</h2>
      
      {/* Description */}
      <div className="prose prose-gray max-w-none mb-6">
        <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
          {displayDescription}
        </div>
        
        {isLongDescription && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            {isExpanded ? '收起' : '展開更多'}
          </button>
        )}
      </div>

      {/* Features */}
      {features && features.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">主要功能</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                  <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-gray-700 text-sm leading-relaxed">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Usage Examples Section */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">使用場景</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2h8zM8 14v.01M12 14v.01M16 14v.01" />
              </svg>
              <span className="font-medium text-blue-900">企業應用</span>
            </div>
            <p className="text-blue-700 text-sm">
              適合中小企業提升工作效率和業務流程管理
            </p>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span className="font-medium text-green-900">學習開發</span>
            </div>
            <p className="text-green-700 text-sm">
              為開發者提供學習參考和代碼示例
            </p>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span className="font-medium text-purple-900">快速原型</span>
            </div>
            <p className="text-purple-700 text-sm">
              快速構建產品原型和概念驗證
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}