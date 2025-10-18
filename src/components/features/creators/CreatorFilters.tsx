'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, Badge, Button } from '@/components/ui'
import { X } from 'lucide-react'

const POPULAR_SKILLS = [
  'React', 'Next.js', 'TypeScript', 'Node.js', 'Python',
  'Vue.js', 'Angular', 'Flutter', 'React Native', 'Swift',
  'Kotlin', 'Java', 'C#', 'Go', 'Rust'
]

const SORT_OPTIONS = [
  { value: 'rating', label: '評分最高' },
  { value: 'popular', label: '最受歡迎' },
  { value: 'apps', label: '作品最多' },
  { value: 'newest', label: '最新加入' }
]

export default function CreatorFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [sortBy, setSortBy] = useState('rating')

  // Initialize from URL params
  useEffect(() => {
    const skills = searchParams.get('skills')?.split(',').filter(Boolean) || []
    const sort = searchParams.get('sortBy') || 'rating'
    
    setSelectedSkills(skills)
    setSortBy(sort)
  }, [searchParams])

  const updateFilters = (newSkills: string[], newSortBy: string) => {
    const params = new URLSearchParams(searchParams.toString())
    
    if (newSkills.length > 0) {
      params.set('skills', newSkills.join(','))
    } else {
      params.delete('skills')
    }
    
    if (newSortBy !== 'rating') {
      params.set('sortBy', newSortBy)
    } else {
      params.delete('sortBy')
    }
    
    router.push(`/creators?${params.toString()}`)
  }

  const toggleSkill = (skill: string) => {
    const newSkills = selectedSkills.includes(skill)
      ? selectedSkills.filter(s => s !== skill)
      : [...selectedSkills, skill]
    
    setSelectedSkills(newSkills)
    updateFilters(newSkills, sortBy)
  }

  const handleSortChange = (newSortBy: string) => {
    setSortBy(newSortBy)
    updateFilters(selectedSkills, newSortBy)
  }

  const clearFilters = () => {
    setSelectedSkills([])
    setSortBy('rating')
    router.push('/creators')
  }

  const hasActiveFilters = selectedSkills.length > 0 || sortBy !== 'rating'

  return (
    <div className="space-y-6">
      {/* Sort Options */}
      <Card className="p-4">
        <h3 className="font-semibold text-gray-900 mb-3">排序方式</h3>
        <div className="space-y-2">
          {SORT_OPTIONS.map((option) => (
            <label key={option.value} className="flex items-center">
              <input
                type="radio"
                name="sortBy"
                value={option.value}
                checked={sortBy === option.value}
                onChange={(e) => handleSortChange(e.target.value)}
                className="mr-2"
              />
              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>
      </Card>

      {/* Skills Filter */}
      <Card className="p-4">
        <h3 className="font-semibold text-gray-900 mb-3">技能專長</h3>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {POPULAR_SKILLS.map((skill) => (
              <Badge
                key={skill}
                variant={selectedSkills.includes(skill) ? 'default' : 'outline'}
                className="cursor-pointer hover:bg-gray-100"
                onClick={() => toggleSkill(skill)}
              >
                {skill}
                {selectedSkills.includes(skill) && (
                  <X className="w-3 h-3 ml-1" />
                )}
              </Badge>
            ))}
          </div>
        </div>
      </Card>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          onClick={clearFilters}
          className="w-full"
        >
          清除所有篩選
        </Button>
      )}
    </div>
  )
}