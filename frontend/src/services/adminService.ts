import type { Listing } from '../types/api'
import { apiRequest } from './apiClient'

export interface PendingModerationListing extends Listing {
  /** Some backend serializers may provide explicit versionId alongside listing id */
  versionId?: string
  submittedAt?: string
  ownerName?: string
  changeSummary?: string
}

export interface ModerationDecisionResult {
  versionId: string
  status: 'approved' | 'rejected'
}

export const adminService = {
  getPendingModeration(token: string, signal?: AbortSignal): Promise<PendingModerationListing[]> {
    return apiRequest<PendingModerationListing[]>('/listings/moderation/pending', {
      method: 'GET',
      token,
      signal,
    })
  },

  approveListingVersion(token: string, versionId: string): Promise<ModerationDecisionResult> {
    return apiRequest<ModerationDecisionResult>(
      `/listings/moderation/${encodeURIComponent(versionId)}/approve`,
      {
        method: 'POST',
        token,
      },
    )
  },

  rejectListingVersion(
    token: string,
    versionId: string,
    reason: string,
  ): Promise<ModerationDecisionResult> {
    return apiRequest<ModerationDecisionResult>(
      `/listings/moderation/${encodeURIComponent(versionId)}/reject`,
      {
        method: 'POST',
        token,
        body: { reason: reason.trim() },
      },
    )
  },
}
