import { useState, useEffect, useCallback } from 'react'
import { App, FilterState } from '@/types'

interface UseAppsReturn {
    apps: App[]
    loading: boolean
    error: string | null
    refetch: () => void
    deleteApp: (id: string) => Promise<boolean>
}

export function useUserApps(): UseAppsReturn {
    const [apps, setApps] = useState<App[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)


    const fetchApps = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)


            const endpoint = '/api/user/apps'
            const response = await fetch(`${endpoint}`)

            if (!response.ok) {
                throw new Error('載入應用程式失敗')
            }

            const data = await response.json()
            console.log("data =========", data)
            if (data.success) {
                setApps(data.data.apps)
            } else {
                throw new Error(data.error?.message || '載入失敗')
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : '未知錯誤')
        } finally {
            setLoading(false)
        }
    }, [])

    const deleteApp = useCallback(async (id: string): Promise<boolean> => {
        try {
            setLoading(true)
            setError(null)


            const endpoint = '/api/apps/' + id;
            const response = await fetch(`${endpoint}`, {
                method: 'DELETE'
            })

            if (!response.ok) {
                throw new Error('刪除應用程式失敗')
            }

            const data = await response.json()
            console.log("data =========", data)
            if (data.success) {
                return true
            } else {
                throw new Error(data.error?.message || '刪除失敗');
                return false;
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : '未知錯誤')
            return false;
        } finally {
            setLoading(false)

        }
    }, [])

    const refetch = useCallback(() => {

        fetchApps()
    }, [fetchApps])

    // Reset to first page when filters change
    useEffect(() => {

        fetchApps()
    }, [])

    return {
        apps,
        loading,
        error,
        refetch,
        deleteApp
    }
}