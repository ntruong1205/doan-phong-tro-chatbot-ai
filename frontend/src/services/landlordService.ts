import type { Listing, ListingInput, ListingPatch, ListingResult } from '../types/api'
import { apiRequest } from './apiClient'

export const landlordService = {
  createListing(token: string, input: ListingInput): Promise<ListingResult> {
    return apiRequest<ListingResult>('/listings', {
      method: 'POST',
      token,
      body: input,
    })
  },

  getOwnListing(token: string, id: string, signal?: AbortSignal): Promise<Listing> {
    return apiRequest<Listing>(`/listings/mine/${encodeURIComponent(id)}`, {
      method: 'GET',
      token,
      signal,
    })
  },

  updateOwnListing(token: string, id: string, patch: ListingPatch): Promise<ListingResult> {
    return apiRequest<ListingResult>(`/listings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      token,
      body: patch,
    })
  },

  hideOwnListing(token: string, id: string): Promise<{ id: string; hidden: boolean }> {
    return apiRequest<{ id: string; hidden: boolean }>(
      `/listings/${encodeURIComponent(id)}/hide`,
      {
        method: 'POST',
        token,
      },
    )
  },

  setListingAvailability(
    token: string,
    id: string,
    available: boolean,
  ): Promise<{ id: string; available: boolean }> {
    return apiRequest<{ id: string; available: boolean }>(
      `/listings/${encodeURIComponent(id)}/availability`,
      {
        method: 'PATCH',
        token,
        body: { available },
      },
    )
  },
}
