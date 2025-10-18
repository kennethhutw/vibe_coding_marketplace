'use client'

import Image from 'next/image'
import Link from 'next/link'
import { User } from '@/types'
import { Badge, Button } from '@/components/ui'
import {
  ArrowLeft,
  Users,
  Calendar,
  MapPin
} from 'lucide-react'

interface TeamProfileProps {
  creator: User
}

export default function TeamProfile({ creator }: TeamProfileProps) {
  const joinDate = new Date(creator.createdAt).toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long'
  })

  return (
    <div>
      {/* Back Navigation */}
      <div className="mb-6">
        <Link href={`/creators/${creator.username}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回個人頁面
          </Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Team Avatar */}
        <div className="flex-shrink-0">
          <div className="relative w-32 h-32">
            {creator.avatar ? (
              <Image
                src={creator.avatar}
                alt={`${creator.displayName} 團隊`}
                fill
                className="rounded-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-4xl">
                {creator.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            {/* Team Badge */}
            <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white rounded-full p-2">
              <Users className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Team Info */}
        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {creator.displayName} 團隊
              </h1>
              <p className="text-gray-600 text-lg mb-2">
                由 @{creator.username} 領導
              </p>

              {creator.profile.bio && (
                <p className="text-gray-700 mb-4 max-w-2xl">
                  {creator.profile.bio}
                </p>
              )}

              {/* Team Meta Info */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
                {creator.profile.location && (
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {creator.profile.location}
                  </div>
                )}

                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  {joinDate} 成立
                </div>

                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  團隊規模：1+ 成員
                </div>
              </div>

              {/* Team Specialties */}
              {creator.profile.skills && creator.profile.skills.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">
                    團隊專長
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {creator.profile.skills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Team Actions */}
            <div className="flex flex-col gap-2">
              <Badge variant="default" className="text-center">
                活躍團隊
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}