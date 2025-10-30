'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { App } from '@/types'
import { Card } from '@/components/ui'
import { formatPrice, formatNumber } from '@/lib/utils'

interface AppCardProps {
  app: App
  variant: 'grid' | 'list'
  showActions?: boolean
  showStats?: boolean
}

export function AppCard({
  app,
  variant,
  showActions = true,
  showStats = true
}: AppCardProps) {
  const router = useRouter()
  const isGridView = variant === 'grid'
  console.log("AppCard =============== ", app)
  const handleCardClick = () => {
    router.push(`/apps/${app._id}`)
  }

  const cardContent = (
    <Card className={`overflow-hidden transition-all duration-200 hover:shadow-lg ${isGridView ? 'h-full' : 'flex flex-row'
      }`}>
      {/* App Logo/Image */}
      <div className={`relative ${isGridView
        ? 'aspect-video w-full'
        : 'w-32 h-32 flex-shrink-0'
        }`}>
        <Image
          src={app.media.logo || '/placeholder-app.png'}
          alt={app.title}
          fill
          className="object-cover"
          sizes={isGridView ? "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw" : "128px"}
        />

        {/* Price Badge */}
        {app.pricing.type !== 'free' && (
          <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
            {app.pricing.price ? formatPrice(app.pricing.price, app.pricing.currency) : 'Freemium'}
          </div>
        )}

        {app.pricing.type === 'free' && (
          <div className="absolute top-2 right-2 bg-green-600 text-white px-2 py-1 rounded text-xs font-medium">
            免費
          </div>
        )}
      </div>

      {/* Content */}
      <div className={`p-4 ${isGridView ? '' : 'flex-1'}`}>
        {/* Title and Creator */}
        <div className="mb-2">
          <h3 className="font-semibold text-gray-900 line-clamp-1 mb-1">
            {app.title}
          </h3>
          <p className="text-sm text-gray-600">
            by {(app.creator as any)?.displayName || (app.creator as any)?.username}
          </p>
        </div>

        {/* Description */}
        <p className={`text-gray-600 text-sm mb-3 ${isGridView ? 'line-clamp-2' : 'line-clamp-1'
          }`}>
          {app.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {app.tags.slice(0, isGridView ? 3 : 2).map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
            >
              {tag}
            </span>
          ))}
          {app.tags.length > (isGridView ? 3 : 2) && (
            <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded">
              +{app.tags.length - (isGridView ? 3 : 2)}
            </span>
          )}
        </div>

        {/* Stats */}
        {showStats && (
          <div className={`flex items-center gap-4 text-sm text-gray-600 ${isGridView ? 'mb-3' : 'mb-2'
            }`}>
            {/* Rating */}
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span>{app.stats.rating.toFixed(1)}</span>
              <span className="text-gray-400">({formatNumber(app.stats.reviewCount)})</span>
            </div>

            {/* Downloads */}
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>{formatNumber(app.stats.downloads)}</span>
            </div>

            {/* Category */}
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <span className="capitalize">{app.category}</span>
            </div>
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className={`flex gap-2 ${isGridView ? '' : 'mt-auto'}`}>
            <Link
              href={`/apps/${app._id}`}
              className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition-colors text-center"
            >
              查看詳情
            </Link>

            {app.isAuctionable && (
              <Link
                href={`/auctions?app=${app._id}`}
                className="px-3 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded hover:bg-gray-50 transition-colors"
              >
                拍賣
              </Link>
            )}
          </div>
        )}
      </div>
    </Card>
  )

  return (
    <div onClick={handleCardClick} className="block">
      {cardContent}
    </div>
  )
}