import { User } from '@/types'

export async function getCreatorByUsername(username: string): Promise<User> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/creators/${username}`, {
    cache: 'no-store' // Ensure fresh data for SSR
  })

  if (!response.ok) {
    throw new Error('Creator not found')
  }

  const result = await response.json()

  if (!result.success) {
    throw new Error(result.error?.message || 'Failed to fetch creator')
  }

  return result.data
}

export async function getCreatorByUserId(userId: string): Promise<User> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/creator/${userId}`, {
    cache: 'no-store' // Ensure fresh data for SSR
  })

  if (!response.ok) {
    throw new Error('Creator not found')
  }

  const result = await response.json()

  if (!result.success) {
    throw new Error(result.error?.message || 'Failed to fetch creator')
  }

  return result.data
}


export async function getCreators(params?: {
  page?: number
  limit?: number
  search?: string
  skills?: string[]
  sortBy?: string
}) {
  const searchParams = new URLSearchParams()

  if (params?.page) searchParams.set('page', params.page.toString())
  if (params?.limit) searchParams.set('limit', params.limit.toString())
  if (params?.search) searchParams.set('search', params.search)
  if (params?.skills?.length) searchParams.set('skills', params.skills.join(','))
  if (params?.sortBy) searchParams.set('sortBy', params.sortBy)

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/creators?${searchParams}`)

  if (!response.ok) {
    throw new Error('Failed to fetch creators')
  }

  const result = await response.json()

  if (!result.success) {
    throw new Error(result.error?.message || 'Failed to fetch creators')
  }

  return result.data
}

export async function getCreatorApps(username: string, params?: {
  page?: number
  limit?: number
  category?: string
  sortBy?: string
}) {
  const searchParams = new URLSearchParams()

  if (params?.page) searchParams.set('page', params.page.toString())
  if (params?.limit) searchParams.set('limit', params.limit.toString())
  if (params?.category) searchParams.set('category', params.category)
  if (params?.sortBy) searchParams.set('sortBy', params.sortBy)

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/creators/${username}/apps?${searchParams}`)

  if (!response.ok) {
    throw new Error('Failed to fetch creator apps')
  }

  const result = await response.json()

  if (!result.success) {
    throw new Error(result.error?.message || 'Failed to fetch creator apps')
  }

  return result.data
}