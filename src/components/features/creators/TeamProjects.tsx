'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { App } from '@/types'
import { Card, Badge, Button } from '@/components/ui'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { 
  Calendar,
  Download,
  Star,
  Users,
  ExternalLink
} from 'lucide-react'

interface TeamProjectsProps {
  creatorUsername: string
}

export default function TeamProjects({ creatorUsername }: TeamProjectsProps) {
  const [projects, setProjects] = useState<App[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTeamProjects = async () => {
      try {
        // In a real app, this would be a specific team projects endpoint
        const response = await fetch(`/api/creators/${creatorUsername}/apps?limit=6&sortBy=newest`)
        const result = await response.json()

        if (result.success) {
          setProjects(result.data.apps)
        }
      } catch (error) {
        console.error('Failed to fetch team projects:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTeamProjects()
  }, [creatorUsername])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          團隊專案
        </h2>
        <Badge variant="outline">
          {projects.length} 個專案
        </Badge>
      </div>

      {projects.length > 0 ? (
        <div className="space-y-4">
          {projects.map((project) => (
            <Card key={project._id.toString()} className="p-6">
              <div className="flex items-start space-x-4">
                {/* Project Logo */}
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 relative">
                    {project.media.logo ? (
                      <Image
                        src={project.media.logo}
                        alt={project.title}
                        fill
                        className="rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold text-lg">
                        {project.title.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                </div>

                {/* Project Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <Link href={`/apps/${project._id}`}>
                        <h3 className="font-semibold text-lg text-gray-900 hover:text-blue-600 transition-colors mb-2">
                          {project.title}
                        </h3>
                      </Link>
                      
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {project.description}
                      </p>

                      {/* Project Meta */}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-3">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(project.createdAt).toLocaleDateString('zh-TW')}
                        </div>
                        
                        <div className="flex items-center">
                          <Download className="w-4 h-4 mr-1" />
                          {project.stats.downloads.toLocaleString()} 下載
                        </div>
                        
                        {project.stats.rating > 0 && (
                          <div className="flex items-center">
                            <Star className="w-4 h-4 mr-1" />
                            {project.stats.rating.toFixed(1)} 評分
                          </div>
                        )}
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-3">
                        <Badge variant="secondary" className="text-xs">
                          {project.category}
                        </Badge>
                        {project.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {project.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{project.tags.length - 3}
                          </Badge>
                        )}
                      </div>

                      {/* Team Collaboration Badge */}
                      <div className="flex items-center">
                        <Badge variant="secondary" className="text-xs">
                          <Users className="w-3 h-3 mr-1" />
                          團隊協作專案
                        </Badge>
                      </div>
                    </div>

                    {/* Action Button */}
                    <Link href={`/apps/${project._id}`}>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        查看詳情
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {/* View All Projects */}
          <div className="text-center pt-4">
            <Link href={`/creators/${creatorUsername}/apps`}>
              <Button variant="outline">
                查看所有專案
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="text-gray-500 text-lg mb-2">
            團隊尚未發布任何專案
          </div>
          <p className="text-gray-400">
            期待團隊的第一個協作作品
          </p>
        </Card>
      )}

      {/* Team Project Stats */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          專案統計
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {projects.length}
            </div>
            <div className="text-sm text-gray-600">總專案數</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {projects.reduce((sum, p) => sum + p.stats.downloads, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">總下載量</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {projects.length > 0 
                ? (projects.reduce((sum, p) => sum + p.stats.rating, 0) / projects.length).toFixed(1)
                : '—'
              }
            </div>
            <div className="text-sm text-gray-600">平均評分</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {new Set(projects.flatMap(p => p.tags)).size}
            </div>
            <div className="text-sm text-gray-600">技術標籤</div>
          </div>
        </div>
      </Card>
    </div>
  )
}