'use client'

import Link from 'next/link'
import Image from 'next/image'
import { User } from '@/types'
import { Badge, Card } from '@/components/ui'
import { Star, Download, Code, MapPin } from 'lucide-react'

interface CreatorCardProps {
  creator: User
}

export default function CreatorCard({ creator }: CreatorCardProps) {
  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <Link href={`/creators/${creator.username}`}>
        <div className="space-y-4">
          {/* Avatar and Basic Info */}
          <div className="flex items-start space-x-4">
            <div className="relative w-16 h-16 flex-shrink-0">
              {creator.avatar ? (
                <Image
                  src={creator.avatar}
                  alt={creator.displayName}
                  fill
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                  {creator.displayName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-gray-900 truncate">
                {creator.displayName}
              </h3>
              <p className="text-gray-600 text-sm">@{creator.username}</p>
              
              {creator.profile.location && (
                <div className="flex items-center text-gray-500 text-sm mt-1">
                  <MapPin className="w-3 h-3 mr-1" />
                  {creator.profile.location}
                </div>
              )}
            </div>
          </div>

          {/* Bio */}
          {creator.profile.bio && (
            <p className="text-gray-600 text-sm line-clamp-2">
              {creator.profile.bio}
            </p>
          )}

          {/* Skills */}
          {creator.profile.skills && creator.profile.skills.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {creator.profile.skills.slice(0, 3).map((skill) => (
                <Badge key={skill} variant="secondary" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {creator.profile.skills.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{creator.profile.skills.length - 3}
                </Badge>
              )}
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center">
              <div className="flex items-center justify-center text-gray-600 mb-1">
                <Code className="w-4 h-4" />
              </div>
              <div className="font-semibold text-sm">{creator.stats.appsCreated}</div>
              <div className="text-xs text-gray-500">應用程式</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center text-gray-600 mb-1">
                <Download className="w-4 h-4" />
              </div>
              <div className="font-semibold text-sm">
                {creator.stats.totalDownloads > 1000 
                  ? `${(creator.stats.totalDownloads / 1000).toFixed(1)}k`
                  : creator.stats.totalDownloads
                }
              </div>
              <div className="text-xs text-gray-500">下載量</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center text-gray-600 mb-1">
                <Star className="w-4 h-4" />
              </div>
              <div className="font-semibold text-sm">
                {creator.stats.rating > 0 ? creator.stats.rating.toFixed(1) : '—'}
              </div>
              <div className="text-xs text-gray-500">評分</div>
            </div>
          </div>
        </div>
      </Link>
    </Card>
  )
}