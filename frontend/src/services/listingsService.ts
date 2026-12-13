import type { Listing, ListingSearchParams } from '../types/api'
import { apiRequest } from './apiClient'

function buildListingQuery(params?: ListingSearchParams): string {
  if (!params) return ''
  const search = new URLSearchParams()
  if (params.areaId) search.set('areaId', params.areaId)
  if (params.minRent) search.set('minRent', params.minRent)
  if (params.maxRent) search.set('maxRent', params.maxRent)
  if (params.amenityIds) search.set('amenityIds', params.amenityIds)
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

export const listingsService = {
  listPublicListings(params?: ListingSearchParams, signal?: AbortSignal): Promise<Listing[]> {
    return apiRequest<Listing[]>(`/listings${buildListingQuery(params)}`, {
      method: 'GET',
      signal,
    })
  },

  getPublicListing(id: string, signal?: AbortSignal): Promise<Listing> {
    return apiRequest<Listing>(`/listings/${encodeURIComponent(id)}`, {
      method: 'GET',
      signal,
    })
  },
}
