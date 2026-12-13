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

export interface PublicReview {
  id: string
  listingId: string
  rating: number
  comment: string
  createdAt: string
}

export interface PublicReviews {
  items: PublicReview[]
  averageRating: number | null
  sampleSize: number
}

export const listingsService = {
  getReviews(id: string, signal?: AbortSignal) {
    return apiRequest<PublicReviews>(`/listings/${encodeURIComponent(id)}/reviews`, { signal })
  },

  createReview(id: string, token: string, body: { rating: number; comment: string }) {
    return apiRequest<PublicReview>(`/listings/${encodeURIComponent(id)}/reviews`, { method: 'POST', token, body })
  },

  reportViolation(token: string, body: { targetType: 'listing' | 'review'; targetId: string; reason: string }) {
    return apiRequest<{ id: string }>('/reports', { method: 'POST', token, body })
  },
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
