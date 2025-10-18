'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { App } from '@/types'
import { formatPrice, formatNumber } from '@/lib/utils'
import { LoadingSpinner } from '@/components/common'

interface AppRecommendationsProps {
  currentAppId: string
  category: string
  tags: string[]
}

export function AppRecommendations({ currentAppId, category, tags }: AppRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<App[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true)
        setError(null)

        const params = new URLSearchParams({
          exclude: currentAppId,
          category,
          tags: tags.slice(0, 3).join(','), // Limit to first 3 tags
          limit: '6'
        })

        const response = await fetch(`/api/apps/recommendations?${params}`)
        const data = await response.json()

        if (data.success) {
          setRecommendations(data.data || [])
        } else {
          throw new Error(data.error?.message || '載入推薦失敗')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : '載入失敗')
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendations()
  }, [currentAppId, category, tags])

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="font-semibold text-gray-900 mb-4">相關推薦</h3>
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      </div>
    )
  }

  if (error || recommendations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <h3 className="font-semibold text-gray-900 mb-4">相關推薦</h3>
        <div className="text-center py-8 text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33" />
          </svg>
          <p className="text-sm">暫無相關推薦</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">相關推薦</h3>
        <Link
          href={`/apps?category=${category}`}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          查看更多
        </Link>
      </div>

      <div className="space-y-4">
        {recommendations.map((app) => (
          <Link
            key={app._id.toString()}
            href={`/apps/${app._id}`}
            className="block group"
          >
            <div className="flex gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
              {/* App Logo */}
              <div className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden">
                <Image
                  src={app.media.logo || '/placeholder-app.png'}
                  alt={app.title}
                  fill
                  className="object-cover"
                />
              </div>

              {/* App Info */}
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                  {app.title}
                </h4>
                
                <p className="text-sm text-gray-600 line-clamp-1 mb-1">
                  {app.description}
                </p>

                {/* Stats */}
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  {/* Rating */}
                  <div className="flex items-center gap-1">
                    <svg className="w-3 h-3 text-yellow-400 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span>{app.stats.rating.toFixed(1)}</span>
                  </div>

                  {/* Downloads */}
                  <div className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3" />
                    </svg>
                    <span>{formatNumber(app.stats.downloads)}</span>
                  </div>

                  {/* Price */}
                  <div className="ml-auto">
                    {app.pricing.type === 'free' ? (
                      <span className="text-green-600 font-medium">免費</span>
                    ) : (
                      <span className="text-gray-900 font-medium">
                        {app.pricing.price ? formatPrice(app.pricing.price, app.pricing.currency) : 'Freemium'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Browse by Category */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <h4 className="font-medium text-gray-900 mb-3">瀏覽分類</h4>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/apps?category=${category}`}
            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm hover:bg-blue-200 transition-colors"
          >
            {category}
          </Link>
          {tags.slice(0, 3).map((tag) => (
            <Link
              key={tag}
              href={`/apps?tags=${tag}`}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
            >
              {tag}
            </Link>
          ))}
        </div>
      </div>

      {/* Popular in Category */}
      <div className="mt-4">
        <Link
          href={`/apps?category=${category}&sortBy=popular`}
          className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg hover:from-blue-100 hover:to-purple-100 transition-colors"
        >
          <div>
            <div className="font-medium text-gray-900">熱門 {category} 應用</div>
            <div className="text-sm text-gray-600">探索更多熱門應用</div>
          </div>
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  )
}