'use client'

import Image from 'next/image'
import Link from 'next/link'
import { User } from '@/types'
import { Badge, Button } from '@/components/ui'
import { 
  MapPin, 
  Globe, 
  Github, 
  Twitter, 
  Linkedin,
  Users,
  Calendar
} from 'lucide-react'

interface CreatorProfileProps {
  creator: User
}

export default function CreatorProfile({ creator }: CreatorProfileProps) {
  const joinDate = new Date(creator.createdAt).toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long'
  })

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Avatar */}
      <div className="flex-shrink-0">
        <div className="relative w-32 h-32">
          {creator.avatar ? (
            <Image
              src={creator.avatar}
              alt={creator.displayName}
              fill
              className="rounded-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-4xl">
              {creator.displayName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </div>

      {/* Profile Info */}
      <div className="flex-1">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {creator.displayName}
            </h1>
            <p className="text-gray-600 text-lg mb-2">@{creator.username}</p>
            
            {creator.profile.bio && (
              <p className="text-gray-700 mb-4 max-w-2xl">
                {creator.profile.bio}
              </p>
            )}

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
              {creator.profile.location && (
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  {creator.profile.location}
                </div>
              )}
              
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                {joinDate} 加入
              </div>
            </div>

            {/* Skills */}
            {creator.profile.skills && creator.profile.skills.length > 0 && (
              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {creator.profile.skills.map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Social Links */}
            <div className="flex items-center gap-3">
              {creator.profile.website && (
                <a
                  href={creator.profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  <Globe className="w-5 h-5" />
                </a>
              )}
              
              {creator.profile.socialLinks?.github && (
                <a
                  href={`https://github.com/${creator.profile.socialLinks.github}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <Github className="w-5 h-5" />
                </a>
              )}
              
              {creator.profile.socialLinks?.twitter && (
                <a
                  href={`https://twitter.com/${creator.profile.socialLinks.twitter}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-blue-400 transition-colors"
                >
                  <Twitter className="w-5 h-5" />
                </a>
              )}
              
              {creator.profile.socialLinks?.linkedin && (
                <a
                  href={`https://linkedin.com/in/${creator.profile.socialLinks.linkedin}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-blue-700 transition-colors"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2">
            <Link href={`/creators/${creator.username}/team`}>
              <Button variant="outline" className="w-full">
                <Users className="w-4 h-4 mr-2" />
                查看團隊
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}