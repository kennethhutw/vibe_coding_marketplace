'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import CreatorCard from './CreatorCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui'
import { User } from '@/types'

interface CreatorGridProps {
  initialCreators?: User[]
}

export default function CreatorGrid({ initialCreators = [] }: CreatorGridProps) {
  const [creators, setCreators] = useState<User[]>(initialCreators)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const searchParams = useSearchParams()

  const fetchCreators = async (pageNum: number, reset = false) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', pageNum.toString())
      params.set('limit', '12')
      
      // Add search params
      const search = searchParams.get('search')
      const skills = searchParams.get('skills')
      const sortBy = searchParams.get('sortBy')
      
      if (search) params.set('search', search)
      if (skills) params.set('skills', skills)
      if (sortBy) params.set('sortBy', sortBy)

      const response = await fetch(`/api/creators?${params}`)
      const result = await response.json()

      if (result.success) {
        const newCreators = result.data.creators
        setCreators(prev => reset ? newCreators : [...prev, ...newCreators])
        setHasMore(result.data.pagination.hasNext)
      }
    } catch (error) {
      console.error('Failed to fetch creators:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch creators when search params change
  useEffect(() => {
    setPage(1)
    fetchCreators(1, true)
  }, [searchParams])

  const loadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    fetchCreators(nextPage)
  }

  if (loading && creators.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    )
  }

  if (creators.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg mb-4">
          沒有找到符合條件的創作者
        </div>
        <p className="text-gray-400">
          嘗試調整搜尋條件或篩選器
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {creators.map((creator) => (
          <CreatorCard key={creator._id.toString()} creator={creator} />
        ))}
      </div>

      {/* Load More */}
      {hasMore && (
        <div className="flex justify-center mt-8">
          <Button
            onClick={loadMore}
            disabled={loading}
            variant="outline"
            size="lg"
          >
            {loading ? '載入中...' : '載入更多'}
          </Button>
        </div>
      )}
    </div>
  )
}