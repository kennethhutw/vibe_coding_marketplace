'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { App } from '@/types'
import { formatPrice, formatNumber } from '@/lib/utils'
import { Button } from '@/components/ui'

interface AppDetailHeaderProps {
  app: App
}

export function AppDetailHeader({ app }: AppDetailHeaderProps) {
  const [isFavorited, setIsFavorited] = useState(false)
  const creator = app.creator as any

  const handleFavorite = async () => {
    // TODO: Implement favorite functionality
    setIsFavorited(!isFavorited)
  }

  const handleDownload = () => {
    // TODO: Implement download functionality
    console.log('Download app:', app._id)
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* App Logo */}
        <div className="flex-shrink-0">
          <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-xl overflow-hidden">
            <Image
              src={app.media.logo || '/placeholder-app.png'}
              alt={app.title}
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* App Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              {/* Title and Creator */}
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                {app.title}
              </h1>
              
              <div className="flex items-center gap-2 mb-3">
                <span className="text-gray-600">by</span>
                <Link 
                  href={`/creators/${creator._id}`}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  {creator.displayName || creator.username}
                </Link>
                {creator.avatar && (
                  <div className="relative w-6 h-6 rounded-full overflow-hidden">
                    <Image
                      src={creator.avatar}
                      alt={creator.displayName || creator.username}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Description */}
              <p className="text-gray-600 mb-4 line-clamp-2">
                {app.description}
              </p>

              {/* Stats */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
                {/* Rating */}
                <div className="flex items-center gap-1">
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(app.stats.rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="font-medium">{app.stats.rating.toFixed(1)}</span>
                  <span className="text-gray-400">
                    ({formatNumber(app.stats.reviewCount)} 評價)
                  </span>
                </div>

                {/* Downloads */}
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>{formatNumber(app.stats.downloads)} 下載</span>
                </div>

                {/* Views */}
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>{formatNumber(app.stats.views)} 瀏覽</span>
                </div>

                {/* Category */}
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <span className="capitalize">{app.category}</span>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {app.tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                  >
                    {tag}
                  </span>
                ))}
                {app.tags.length > 5 && (
                  <span className="px-3 py-1 bg-gray-100 text-gray-500 text-sm rounded-full">
                    +{app.tags.length - 5} 更多
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 md:w-48">
              {/* Price */}
              <div className="text-center">
                {app.pricing.type === 'free' ? (
                  <div className="text-2xl font-bold text-green-600">免費</div>
                ) : (
                  <div className="text-2xl font-bold text-gray-900">
                    {app.pricing.price ? formatPrice(app.pricing.price, app.pricing.currency) : 'Freemium'}
                  </div>
                )}
              </div>

              {/* Download Button */}
              <Button
                onClick={handleDownload}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                size="lg"
              >
                {app.pricing.type === 'free' ? '免費下載' : '立即購買'}
              </Button>

              {/* Secondary Actions */}
              <div className="flex gap-2">
                <Button
                  onClick={handleFavorite}
                  variant="outline"
                  className="flex-1"
                >
                  <svg 
                    className={`w-4 h-4 mr-1 ${isFavorited ? 'fill-current text-red-500' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  收藏
                </Button>

                <Button variant="outline" className="flex-1">
                  分享
                </Button>
              </div>

              {/* Auction Link */}
              {app.isAuctionable && (
                <Link
                  href={`/auctions?app=${app._id}`}
                  className="w-full px-4 py-2 border-2 border-orange-500 text-orange-600 hover:bg-orange-50 rounded-lg text-center font-medium transition-colors"
                >
                  參與拍賣
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}