import { useState, useEffect } from 'react'
import { Investment, ApiResponse } from '@/types'

interface UseInvestmentsOptions {
  appId?: string
  type?: 'sponsorship' | 'investment'
  status?: 'pending' | 'completed' | 'refunded'
  page?: number
  limit?: number
}

interface InvestmentStats {
  sponsorship: { totalAmount: number; count: number }
  investment: { totalAmount: number; count: number }
  total: { amount: number; count: number }
  recentInvestors?: Investment[]
  topApps?: any[]
  recentInvestments?: Investment[]
}

export function useInvestments(options: UseInvestmentsOptions = {}) {
  const [investments, setInvestments] = useState<Investment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })

  const fetchInvestments = async () => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      if (options.appId) params.append('appId', options.appId)
      if (options.type) params.append('type', options.type)
      if (options.status) params.append('status', options.status)
      if (options.page) params.append('page', options.page.toString())
      if (options.limit) params.append('limit', options.limit.toString())

      const response = await fetch(`/api/investments?${params}`)
      const result: ApiResponse<{ investments: Investment[]; pagination: any }> = await response.json()

      if (result.success && result.data) {
        setInvestments(result.data.investments)
        setPagination(result.data.pagination)
      } else {
        setError(result.error?.message || 'Failed to fetch investments')
      }
    } catch (err) {
      setError('Network error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInvestments()
  }, [options.appId, options.type, options.status, options.page, options.limit])

  const createInvestment = async (data: {
    appId: string
    type: 'sponsorship' | 'investment'
    amount: number
    currency?: string
    message?: string
    isAnonymous?: boolean
  }) => {
    try {
      const response = await fetch('/api/investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })

      const result: ApiResponse<Investment> = await response.json()

      if (result.success && result.data) {
        // Refresh the list
        await fetchInvestments()
        return result.data
      } else {
        throw new Error(result.error?.message || 'Failed to create investment')
      }
    } catch (err) {
      throw err
    }
  }

  const updateInvestment = async (id: string, data: {
    status?: 'pending' | 'completed' | 'refunded'
    message?: string
    isAnonymous?: boolean
  }) => {
    try {
      const response = await fetch(`/api/investments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })

      const result: ApiResponse<Investment> = await response.json()

      if (result.success && result.data) {
        // Update the local state
        setInvestments(prev => 
          prev.map(inv => inv._id === id ? result.data! : inv)
        )
        return result.data
      } else {
        throw new Error(result.error?.message || 'Failed to update investment')
      }
    } catch (err) {
      throw err
    }
  }

  const cancelInvestment = async (id: string) => {
    try {
      const response = await fetch(`/api/investments/${id}`, {
        method: 'DELETE'
      })

      const result: ApiResponse = await response.json()

      if (result.success) {
        // Remove from local state
        setInvestments(prev => prev.filter(inv => inv._id !== id))
        return true
      } else {
        throw new Error(result.error?.message || 'Failed to cancel investment')
      }
    } catch (err) {
      throw err
    }
  }

  return {
    investments,
    loading,
    error,
    pagination,
    createInvestment,
    updateInvestment,
    cancelInvestment,
    refetch: fetchInvestments
  }
}

export function useInvestmentStats(appId?: string) {
  const [stats, setStats] = useState<InvestmentStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = async () => {
    setLoading(true)
    setError(null)

    try {
      const params = appId ? `?appId=${appId}` : ''
      const response = await fetch(`/api/investments/stats${params}`)
      const result: ApiResponse<InvestmentStats> = await response.json()

      if (result.success && result.data) {
        setStats(result.data)
      } else {
        setError(result.error?.message || 'Failed to fetch investment stats')
      }
    } catch (err) {
      setError('Network error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [appId])

  return {
    stats,
    loading,
    error,
    refetch: fetchStats
  }
}