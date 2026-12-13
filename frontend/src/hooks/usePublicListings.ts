import { useCallback, useEffect, useState } from 'react'
import { ApiClientError } from '../services/apiClient'
import { listingsService } from '../services/listingsService'
import type { Listing, ListingSearchParams } from '../types/api'

export type ListingsLoadState = 'loading' | 'ready' | 'empty' | 'error' | 'unavailable'

export interface UsePublicListingsResult {
  items: Listing[]
  state: ListingsLoadState
  errorMessage: string | null
  reload: () => void
}

interface FetchSnapshot {
  key: string
  items: Listing[]
  state: Exclude<ListingsLoadState, 'loading'>
  errorMessage: string | null
}

export function usePublicListings(params?: ListingSearchParams): UsePublicListingsResult {
  const areaId = params?.areaId
  const minRent = params?.minRent
  const maxRent = params?.maxRent
  const amenityIds = params?.amenityIds

  const [tick, setTick] = useState(0)
  const requestKey = `${areaId ?? ''}|${minRent ?? ''}|${maxRent ?? ''}|${amenityIds ?? ''}|${tick}`

  const [snapshot, setSnapshot] = useState<FetchSnapshot | null>(null)

  const reload = useCallback(() => {
    setTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    listingsService
      .listPublicListings(
        {
          areaId,
          minRent,
          maxRent,
          amenityIds,
        },
        controller.signal,
      )
      .then((data) => {
        if (controller.signal.aborted) return
        setSnapshot({
          key: requestKey,
          items: data,
          state: data.length > 0 ? 'ready' : 'empty',
          errorMessage: null,
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiClientError && error.isUnavailable) {
          setSnapshot({
            key: requestKey,
            items: [],
            state: 'unavailable',
            errorMessage: error.message,
          })
          return
        }
        setSnapshot({
          key: requestKey,
          items: [],
          state: 'error',
          errorMessage:
            error instanceof Error ? error.message : 'Không thể tải danh sách phòng từ hệ thống.',
        })
      })

    return () => {
      controller.abort()
    }
  }, [areaId, minRent, maxRent, amenityIds, requestKey])

  if (!snapshot || snapshot.key !== requestKey) {
    return { items: [], state: 'loading', errorMessage: null, reload }
  }

  return {
    items: snapshot.items,
    state: snapshot.state,
    errorMessage: snapshot.errorMessage,
    reload,
  }
}
