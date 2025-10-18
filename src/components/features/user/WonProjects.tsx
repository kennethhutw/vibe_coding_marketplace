'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Pagination } from '@/components/common/Pagination'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { Trophy, Download, MessageCircle, Star, AlertCircle, CheckCircle } from 'lucide-react'
import Link from 'next/link'

interface WonProject {
  _id: string
  auction: {
    _id: string
    title: string
    description: string
    app: {
      _id: string
      title: string
      logo: string
      category: string
    }
    creator: {
      _id: string
      username: string
      displayName: string
      avatar?: string
    }
    finalBid: number
    endTime: Date
  }
  paymentStatus: 'pending' | 'completed' | 'failed'
  transferStatus: 'pending' | 'completed'
  downloadUrl?: string
  sourceCodeUrl?: string
  documentation?: string
  supportUntil?: Date
  rating?: number
  review?: string
  createdAt: Date
}

interface WonProjectsProps {
  limit?: number
  showHeader?: boolean
}

export function WonProjects({ limit, showHeader = true }: WonProjectsProps) {
  const [projects, setProjects] = useState<WonProject[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState<'all' | 'completed' | 'pending' | 'issues'>('all')

  useEffect(() => {
    fetchWonProjects()
  }, [currentPage, filter, limit])

  const fetchWonProjects = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        filter,
        ...(limit && { limit: limit.toString() })
      })
      
      const response = await fetch(`/api/user/won-projects?${params}`)
      if (response.ok) {
        const data = await response.json()
        setProjects(data.projects)
        setTotalPages(data.totalPages)
      }
    } catch (error) {
      console.error('Failed to fetch won projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (project: WonProject) => {
    if (project.paymentStatus === 'failed') {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          付款失敗
        </Badge>
      )
    }

    if (project.paymentStatus === 'pending') {
      return (
        <Badge variant="warning" className="flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          待付款
        </Badge>
      )
    }

    if (project.transferStatus === 'pending') {
      return (
        <Badge variant="outline" className="flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          待交付
        </Badge>
      )
    }

    return (
      <Badge variant="success" className="flex items-center gap-1">
        <CheckCircle className="h-3 w-3" />
        已完成
      </Badge>
    )
  }

  const submitRating = async (projectId: string, rating: number, review?: string) => {
    try {
      const response = await fetch(`/api/user/won-projects/${projectId}/rating`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rating, review })
      })
      
      if (response.ok) {
        setProjects(prev => prev.map(project => 
          project._id === projectId ? { ...project, rating, review } : project
        ))
      }
    } catch (error) {
      console.error('Failed to submit rating:', error)
    }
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
          <h2 className="text-2xl font-bold text-gray-900">得標專案</h2>
          <div className="flex gap-2">
            {(['all', 'completed', 'pending', 'issues'] as const).map((filterType) => (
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
                {filterType === 'completed' && '已完成'}
                {filterType === 'pending' && '進行中'}
                {filterType === 'issues' && '有問題'}
              </button>
            ))}
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <Card className="p-8 text-center">
          <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">尚無得標專案</h3>
          <p className="text-gray-500 mb-4">參與拍賣並成功得標後，您的專案將會顯示在這裡</p>
          <Link
            href="/auctions"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            瀏覽拍賣
          </Link>
        </Card>
      ) : (
        <div className="space-y-6">
          {projects.map((project) => (
            <Card key={project._id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4 flex-1">
                  <img
                    src={project.auction.app.logo || '/placeholder-app.png'}
                    alt={project.auction.app.title}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {project.auction.title}
                      </h3>
                      {getStatusBadge(project)}
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">{project.auction.app.title}</p>
                    <p className="text-gray-600 mb-3 line-clamp-2">{project.auction.description}</p>
                    
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={project.auction.creator.avatar || '/placeholder-avatar.png'}
                          alt={project.auction.creator.displayName}
                          className="w-6 h-6 rounded-full"
                        />
                        <Link
                          href={`/creators/${project.auction.creator.username}`}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          {project.auction.creator.displayName}
                        </Link>
                      </div>
                      <span className="text-sm text-gray-500">
                        得標價格: ${project.auction.finalBid.toLocaleString()}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatDistanceToNow(new Date(project.auction.endTime), { 
                          locale: zhTW, 
                          addSuffix: true 
                        })}得標
                      </span>
                    </div>

                    {project.supportUntil && (
                      <div className="text-sm text-gray-500 mb-3">
                        技術支援至: {new Date(project.supportUntil).toLocaleDateString('zh-TW')}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center gap-3">
                  {project.downloadUrl && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={project.downloadUrl} download>
                        <Download className="h-4 w-4 mr-2" />
                        下載應用程式
                      </a>
                    </Button>
                  )}
                  
                  {project.sourceCodeUrl && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={project.sourceCodeUrl} target="_blank" rel="noopener noreferrer">
                        查看原始碼
                      </a>
                    </Button>
                  )}
                  
                  {project.documentation && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={project.documentation} target="_blank" rel="noopener noreferrer">
                        查看文檔
                      </a>
                    </Button>
                  )}

                  <Button size="sm" variant="outline">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    聯繫創作者
                  </Button>
                </div>

                {/* Rating Section */}
                {project.transferStatus === 'completed' && (
                  <div className="flex items-center gap-2">
                    {project.rating ? (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">已評分 {project.rating}/5</span>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          // Open rating modal (implement modal component)
                          const rating = prompt('請給予評分 (1-5):')
                          if (rating && parseInt(rating) >= 1 && parseInt(rating) <= 5) {
                            const review = prompt('請留下評價 (可選):')
                            submitRating(project._id, parseInt(rating), review || undefined)
                          }
                        }}
                      >
                        <Star className="h-4 w-4 mr-2" />
                        評分
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {project.review && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">我的評價: {project.review}</p>
                </div>
              )}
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