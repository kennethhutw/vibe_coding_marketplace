import { Suspense } from 'react'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import TeamProfile from '@/components/features/creators/TeamProfile'
import TeamMembers from '@/components/features/creators/TeamMembers'
import TeamProjects from '@/components/features/creators/TeamProjects'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { getCreatorByUsername } from '@/lib/api/creators'

interface TeamPageProps {
  params: {
    username: string
  }
}

export async function generateMetadata({ params }: TeamPageProps): Promise<Metadata> {
  try {
    const creator = await getCreatorByUsername(params.username)
    
    return {
      title: `${creator.displayName} 團隊 - Vibe Coding Platform`,
      description: `了解 ${creator.displayName} 團隊成員和協作項目`,
    }
  } catch {
    return {
      title: '團隊未找到 - Vibe Coding Platform',
    }
  }
}

export default async function TeamPage({ params }: TeamPageProps) {
  let creator
  
  try {
    creator = await getCreatorByUsername(params.username)
  } catch {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Team Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-8">
          <Suspense fallback={<LoadingSpinner />}>
            <TeamProfile creator={creator} />
          </Suspense>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <Suspense fallback={<LoadingSpinner />}>
              <TeamMembers creatorUsername={creator.username} />
            </Suspense>
            
            <Suspense fallback={<LoadingSpinner />}>
              <TeamProjects creatorUsername={creator.username} />
            </Suspense>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Team Stats or Additional Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">團隊資訊</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">成立時間</span>
                  <span className="font-medium">
                    {new Date(creator.createdAt).getFullYear()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">專案數量</span>
                  <span className="font-medium">{creator.stats.appsCreated}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">總下載量</span>
                  <span className="font-medium">
                    {creator.stats.totalDownloads.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}