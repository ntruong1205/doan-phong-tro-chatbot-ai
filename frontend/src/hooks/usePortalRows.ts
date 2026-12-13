import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiClient'
import { useAuth } from './useAuth'
import type { PortalBlockState } from '../components/student/PortalPrimitives'

export function usePortalRows<T>(path: string) {
  const { accessToken } = useAuth()
  const [rows, setRows] = useState<T[]>([])
  const [loadState, setLoadState] = useState<PortalBlockState | 'ready'>('loading')
  const [revision, refresh] = useState(0)
  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    apiRequest<T[]>(path, { token: accessToken, signal: controller.signal })
      .then(data => {
        if (controller.signal.aborted) return
        if (!Array.isArray(data)) throw new Error()
        setRows(data)
        setLoadState('ready')
      }).catch(() => { if (!controller.signal.aborted) setLoadState('error') })
    return () => controller.abort()
  }, [accessToken, path, revision])
  return { rows, setRows, loadState, reload: () => refresh(n => n + 1) }
}
