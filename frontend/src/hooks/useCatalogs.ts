import { useEffect, useState } from 'react'
import { apiRequest } from '../services/apiClient'
import type { AreaSummary, AmenitySummary } from '../types/api'

export function useCatalogs() {
  const [availableAreas, setAreas] = useState<AreaSummary[]>([])
  const [availableAmenities, setAmenities] = useState<AmenitySummary[]>([])
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    apiRequest<AreaSummary[]>('/areas', {signal}).then(setAreas).catch(() => {})
    apiRequest<AmenitySummary[]>('/amenities', {signal}).then(setAmenities).catch(() => {})
    return () => controller.abort()
  }, [])
  return { availableAreas, availableAmenities }
}
