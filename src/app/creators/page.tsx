import { Suspense } from 'react'
import { Metadata } from 'next'
import CreatorGrid from '@/components/features/creators/CreatorGrid'
import CreatorFilters from '@/components/features/creators/CreatorFilters'
import CreatorSearch from '@/components/features/creators/CreatorSearch'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { MainLayout } from '@/components/layout/MainLayout'

export const metadata: Metadata = {
  title: '創作者 - Vibe Coding Platform',
  description: '探索優秀的應用程式創作者和開發團隊',
}

export default function CreatorsPage() {
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          創作者
        </h1>
        <p className="text-lg text-gray-600">
          探索優秀的應用程式創作者和開發團隊
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="lg:w-64 flex-shrink-0">
          <div className="sticky top-4 space-y-6">
            <CreatorSearch />
            <CreatorFilters />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <Suspense fallback={<LoadingSpinner />}>
            <CreatorGrid />
          </Suspense>
        </main>
      </div>
    </div>
    </MainLayout>
  )
}