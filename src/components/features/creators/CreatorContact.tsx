'use client'

import { useState } from 'react'
import { User } from '@/types'
import { Card, Button } from '@/components/ui'
import { 
  Mail, 
  Globe, 
  Github, 
  Twitter, 
  Linkedin,
  MessageCircle,
  ExternalLink
} from 'lucide-react'

interface CreatorContactProps {
  creator: User
}

export default function CreatorContact({ creator }: CreatorContactProps) {
  const [showEmail, setShowEmail] = useState(false)

  const handleContactClick = () => {
    if (creator.preferences.privacy.showEmail) {
      setShowEmail(true)
    } else {
      // In a real app, this would open a contact form modal
      alert('請通過平台內訊息系統聯繫此創作者')
    }
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        聯繫方式
      </h3>
      
      <div className="space-y-4">
        {/* Contact Button */}
        <Button 
          onClick={handleContactClick}
          className="w-full"
          variant="default"
        >
          <MessageCircle className="w-4 h-4 mr-2" />
          聯繫創作者
        </Button>

        {/* Email (if allowed to show) */}
        {showEmail && creator.preferences.privacy.showEmail && (
          <div className="flex items-center p-3 bg-gray-50 rounded-lg">
            <Mail className="w-4 h-4 text-gray-500 mr-2" />
            <a 
              href={`mailto:${creator.email}`}
              className="text-sm text-blue-600 hover:underline"
            >
              {creator.email}
            </a>
          </div>
        )}

        {/* Social Links */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            社交媒體
          </h4>
          
          {creator.profile.website && (
            <a
              href={creator.profile.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Globe className="w-4 h-4 mr-3" />
              <span className="text-sm">個人網站</span>
              <ExternalLink className="w-3 h-3 ml-auto" />
            </a>
          )}
          
          {creator.profile.socialLinks?.github && (
            <a
              href={`https://github.com/${creator.profile.socialLinks.github}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Github className="w-4 h-4 mr-3" />
              <span className="text-sm">GitHub</span>
              <ExternalLink className="w-3 h-3 ml-auto" />
            </a>
          )}
          
          {creator.profile.socialLinks?.twitter && (
            <a
              href={`https://twitter.com/${creator.profile.socialLinks.twitter}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center p-2 text-gray-600 hover:text-blue-400 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Twitter className="w-4 h-4 mr-3" />
              <span className="text-sm">Twitter</span>
              <ExternalLink className="w-3 h-3 ml-auto" />
            </a>
          )}
          
          {creator.profile.socialLinks?.linkedin && (
            <a
              href={`https://linkedin.com/in/${creator.profile.socialLinks.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center p-2 text-gray-600 hover:text-blue-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Linkedin className="w-4 h-4 mr-3" />
              <span className="text-sm">LinkedIn</span>
              <ExternalLink className="w-3 h-3 ml-auto" />
            </a>
          )}
        </div>

        {/* No social links message */}
        {!creator.profile.website && 
         !creator.profile.socialLinks?.github && 
         !creator.profile.socialLinks?.twitter && 
         !creator.profile.socialLinks?.linkedin && (
          <div className="text-center py-4">
            <p className="text-sm text-gray-500">
              創作者尚未提供社交媒體連結
            </p>
          </div>
        )}

        {/* Privacy Notice */}
        <div className="pt-4 border-t">
          <p className="text-xs text-gray-500 text-center">
            聯繫時請遵守平台社群規範
          </p>
        </div>
      </div>
    </Card>
  )
}