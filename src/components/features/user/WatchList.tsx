'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Pagination } from '@/components/common/Pagination'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { Heart, Clock, TrendingUp, Eye, Star } from 'lucide-react'
import Link from 'next/link'

interface WatchListItem {
  _id: string
  app: {
    _id: string
    title: string
    description: string
    logo: string
    category: string
    stats: {
      rating: number
      downloads: number
    }
    pricing: {
      type: 'free' | 'paid' | 'freemium'
      price?: number
    }
  }
  auction?: {
    _id: string
    status: 'pending' | 'active' | 'ended' | 'cancelled'
    currentBid: number
    endTime: Date
    bidCount: number
  }
  addedAt: Date
  notifyOnAuction: boolean
  notifyOnPriceChange: boolean
}

interface WatchListProps {
  limit?: number
  showHeader?: boolean
}

export function WatchList({ limit, showHeader = true }: WatchListProps) {
  const [watchList, setWatchList] = useState<WatchListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState<'all' | 'apps' | 'auctions'>('all')

  useEffect(() => {
    fetchWatchList()
  }, [currentPage, filter, limit])

  const fetchWatchList = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        filter,
        ...(limit && { limit: limit.toString() })
      })
      
      const response = await fetch(`/api/user/watchlist?${params}`)
      if (response.ok) {
        const data = await response.json()
        setWatchList(data.items)
        setTotalPages(data.totalPages)
      }
    } catch (error) {
      console.error('Failed to fetch watch list:', error)
    } finally {
      setLoading(false)
    }
  }

  const removeFromWatchList = async (itemId: string) => {
    try {
      const response = await fetch(`/api/user/watchlist/${itemId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setWatchList(prev => prev.filter(item => item._id !== itemId))
      }
    } catch (error) {
      console.error('Failed to remove from watch list:', error)
    }
  }

  const updateNotificationSettings = async (itemId: string, settings: Partial<Pick<WatchListItem, 'notifyOnAuction' | 'notifyOnPriceChange'>>) => {
    try {
      const response = await fetch(`/api/user/watchlist/${itemId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settings)
      })
      
      if (response.ok) {
        setWatchList(prev => prev.map(item => 
          item._id === itemId ? { ...item, ...settings } : item
        ))
      }
    } catch (error) {
      console.error('Failed to update notification settings:', error)
    }
  }

  const getAuctionStatus = (auction?: WatchListItem['auction']) => {
    if (!auction) return null

    if (auction.status === 'active') {
      const now = new Date()
      const endTime = new Date(auction.endTime)
      if (endTime > now) {
        return (
          <div className="flex items-center gap-2">
            <Badge variant="success" className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              拍賣中
            </Badge>
            <div className="flex items-center text-sm text-gray-500">
              <Clock className="h-4 w-4 mr-1" />
              {formatDistanceToNow(endTime, { locale: zhTW, addSuffix: true })}結束
            </div>
          </div>
        )
      }
    }

    if (auction.status === 'ended') {
      return <Badge variant="secondary">已結束</Badge>
    }

    if (auction.status === 'pending') {
      return <Badge variant="outline">即將開始</Badge>
    }

    return <Badge variant="destructive">已取消</Badge>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div>
      {showHeader && (
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">追蹤清單</h2>
          <div className="flex gap-2">
            {(['all', 'apps', 'auctions'] as const).map((filterType) => (
              <button
                key={filterType}
                onClick={() => {
                  setFilter(filterType)
                  setCurrentPage(1)
                }}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  filter === filterType
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {filterType === 'all' && '全部'}
                {filterType === 'apps' && '應用程式'}
                {filterType === 'auctions' && '拍賣項目'}
              </button>
            ))}
          </div>
        </div>
      )}

      {watchList.length === 0 ? (
        <Card className="p-8 text-center">
          <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">追蹤清單是空的</h3>
          <p className="text-gray-500 mb-4">將感興趣的應用程式加入追蹤清單，隨時關注最新動態</p>
          <Link
            href="/apps"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            瀏覽應用程式
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {watchList.map((item) => (
            <Card key={item._id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <img
                    src={item.app.logo || '/placeholder-app.png'}
                    alt={item.app.title}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Link
                        href={`/apps/${item.app._id}`}
                        className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                      >
                        {item.app.title}
                      </Link>
                      <Badge variant="outline">{item.app.category}</Badge>
                    </div>
                    
                    <p className="text-gray-600 mb-3 line-clamp-2">{item.app.description}</p>
                    
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">{item.app.stats.rating}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{item.app.stats.downloads.toLocaleString()} 下載</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {item.app.pricing.type === 'free' ? '免費' : 
                         item.app.pricing.type === 'paid' ? `$${item.app.pricing.price}` : 
                         '免費增值'}
                      </div>
                    </div>

                    {item.auction && (
                      <div className="mb-3">
                        {getAuctionStatus(item.auction)}
                        {item.auction.status === 'active' && (
                          <div className="mt-2 text-sm text-gray-600">
                            目前出價: ${item.auction.currentBid.toLocaleString()} ({item.auction.bidCount} 次競標)
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>
                        加入於 {formatDistanceToNow(new Date(item.addedAt), { 
                          locale: zhTW, 
                          addSuffix: true 
                        })}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={item.notifyOnAuction}
                            onChange={(e) => updateNotificationSettings(item._id, { 
                              notifyOnAuction: e.target.checked 
                            })}
                            className="rounded"
                          />
                          拍賣通知
                        </label>
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={item.notifyOnPriceChange}
                            onChange={(e) => updateNotificationSettings(item._id, { 
                              notifyOnPriceChange: e.target.checked 
                            })}
                            className="rounded"
                          />
                          價格變動通知
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2 ml-4">
                  {item.auction && (
                    <Link href={`/auctions/${item.auction._id}`}>
                      <Button size="sm" variant="outline">
                        查看拍賣
                      </Button>
                    </Link>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeFromWatchList(item._id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    移除
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {!limit && totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}