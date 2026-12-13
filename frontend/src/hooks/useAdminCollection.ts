import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'

export function useAdminCollection<T>(
  preview: boolean,
  load: (token: string, signal: AbortSignal) => Promise<T[]>,
  empty: T[],
) {
  const { accessToken } = useAuth()
  const [revision, setRevision] = useState(0)
  const [snapshot, setSnapshot] = useState<{ token: string; revision: number; items: T[] | null } | null>(null)

  useEffect(() => {
    if (preview || !accessToken) return
    const request = new AbortController()
    load(accessToken, request.signal)
      .then((items) => {
        if (!request.signal.aborted) setSnapshot({ token: accessToken, revision, items })
      })
      .catch(() => {
        if (!request.signal.aborted) setSnapshot({ token: accessToken, revision, items: null })
      })
    return () => request.abort()
  }, [accessToken, load, preview, revision])

  const current = snapshot && snapshot.token === accessToken ? snapshot : null
  const status = !accessToken ? 'unavailable' : current?.revision !== revision
    ? 'loading'
    : current.items === null ? 'error' : 'ready'

  return {
    items: current?.items ?? empty, accessToken, status,
    reload: () => setRevision((value) => value + 1),
  } as const
}
