'use client'

import Image from 'next/image'
import { Card, Badge } from '@/components/ui'
import { 
  Crown,
  User,
  Github,
  Twitter,
  Linkedin,
  Globe
} from 'lucide-react'

interface TeamMember {
  id: string
  name: string
  role: string
  avatar?: string
  bio?: string
  skills: string[]
  socialLinks?: {
    github?: string
    twitter?: string
    linkedin?: string
    website?: string
  }
  isLeader?: boolean
  joinDate: string
}

interface TeamMembersProps {
  creatorUsername: string
}

export default function TeamMembers({ creatorUsername }: TeamMembersProps) {
  // In a real app, this would fetch team members from API
  // For now, we'll show a placeholder structure
  const teamMembers: TeamMember[] = [
    {
      id: creatorUsername,
      name: '團隊領導者',
      role: '創辦人 & 全端開發者',
      bio: '負責產品規劃、架構設計和團隊管理',
      skills: ['React', 'Node.js', 'TypeScript', 'AWS'],
      isLeader: true,
      joinDate: '2022-01-01',
      socialLinks: {
        github: 'teamleader',
        twitter: 'teamleader'
      }
    }
    // Additional team members would be fetched from API
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          團隊成員
        </h2>
        <Badge variant="outline">
          {teamMembers.length} 位成員
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teamMembers.map((member) => (
          <Card key={member.id} className="p-6">
            <div className="flex items-start space-x-4">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-16 h-16 relative">
                  {member.avatar ? (
                    <Image
                      src={member.avatar}
                      alt={member.name}
                      fill
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                
                {/* Leader Badge */}
                {member.isLeader && (
                  <div className="absolute -top-1 -right-1 bg-yellow-500 text-white rounded-full p-1">
                    <Crown className="w-3 h-3" />
                  </div>
                )}
              </div>

              {/* Member Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {member.name}
                  </h3>
                  {member.isLeader && (
                    <Badge variant="secondary" className="text-xs">
                      領導者
                    </Badge>
                  )}
                </div>
                
                <p className="text-sm text-gray-600 mb-2">
                  {member.role}
                </p>

                {member.bio && (
                  <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                    {member.bio}
                  </p>
                )}

                {/* Skills */}
                {member.skills.length > 0 && (
                  <div className="mb-3">
                    <div className="flex flex-wrap gap-1">
                      {member.skills.slice(0, 3).map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {member.skills.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{member.skills.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Social Links */}
                <div className="flex items-center gap-2">
                  {member.socialLinks?.github && (
                    <a
                      href={`https://github.com/${member.socialLinks.github}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                  
                  {member.socialLinks?.twitter && (
                    <a
                      href={`https://twitter.com/${member.socialLinks.twitter}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-blue-400 transition-colors"
                    >
                      <Twitter className="w-4 h-4" />
                    </a>
                  )}
                  
                  {member.socialLinks?.linkedin && (
                    <a
                      href={`https://linkedin.com/in/${member.socialLinks.linkedin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-blue-700 transition-colors"
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                  )}
                  
                  {member.socialLinks?.website && (
                    <a
                      href={member.socialLinks.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}

        {/* Add Member Placeholder (for team leaders) */}
        <Card className="p-6 border-dashed border-2 border-gray-300">
          <div className="flex flex-col items-center justify-center text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="font-medium text-gray-900 mb-2">
              邀請團隊成員
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              擴展您的團隊，共同創造更好的作品
            </p>
            <div className="text-xs text-gray-400">
              功能開發中...
            </div>
          </div>
        </Card>
      </div>

      {/* Team Stats */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          團隊統計
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {teamMembers.length}
            </div>
            <div className="text-sm text-gray-600">團隊成員</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {new Set(teamMembers.flatMap(m => m.skills)).size}
            </div>
            <div className="text-sm text-gray-600">技能專長</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {new Date().getFullYear() - new Date(Math.min(...teamMembers.map(m => new Date(m.joinDate).getTime()))).getFullYear()}
            </div>
            <div className="text-sm text-gray-600">合作年數</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              100%
            </div>
            <div className="text-sm text-gray-600">活躍度</div>
          </div>
        </div>
      </Card>
    </div>
  )
}