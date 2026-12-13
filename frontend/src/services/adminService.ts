import type { Listing } from '../types/api'
import { apiRequest } from './apiClient'
import type {
  AdminAuditAction, AdminAuditLogRecord, AdminListingRecord, AdminReportRecord,
  AdminReportStatus, AdminReviewRecord, AdminStats, AdminUserRecord,
} from '../types/admin'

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

type AuditRow = {
  id: string
  actorId: string
  action: AdminAuditAction
  targetType: string
  targetId: string
  reason: string
  occurredAt: string
}

const auditLabels: Record<AdminAuditAction, string> = {
  approve_listing: 'Duyệt tin',
  reject_listing: 'Từ chối tin',
  hide_listing: 'Ẩn tin',
  hide_review: 'Ẩn đánh giá',
  lock_account: 'Khóa tài khoản',
  unlock_account: 'Mở khóa tài khoản',
  change_report_status: 'Đổi trạng thái báo cáo',
}

async function listAdminRecords<T extends { id: string }>(path: string, token: string, signal: AbortSignal) {
  const rows = new Map<string, T>()
  const pageSize = 100
  let totalPages = 1
  for (let page = 1; page <= totalPages; page++) {
    const result = await apiRequest<{ items: T[]; total: number }>(`${path}?page=${page}&pageSize=${pageSize}`, { token, signal })
    if (page === 1) totalPages = Math.ceil(result.total / pageSize)
    for (const item of result.items) rows.set(item.id, item)
  }
  return [...rows.values()]
}

export const adminService = {
  listReports: (token: string, signal: AbortSignal) =>
    listAdminRecords<AdminReportRecord>('/admin/reports', token, signal),
  listUsers: (token: string, signal: AbortSignal) =>
    listAdminRecords<AdminUserRecord>('/admin/accounts', token, signal),
  listListings: (token: string, signal: AbortSignal) =>
    listAdminRecords<AdminListingRecord>('/admin/listings', token, signal),
  listReviews: (token: string, signal: AbortSignal) =>
    listAdminRecords<AdminReviewRecord>('/admin/reviews', token, signal),

  async listAudit(token: string, signal: AbortSignal): Promise<AdminAuditLogRecord[]> {
    const rows = await listAdminRecords<AuditRow>('/admin/handling-log', token, signal)
    return rows.map((row) => ({
      id: row.id, actor: row.actorId, action: row.action, actionLabel: auditLabels[row.action],
      target: `${row.targetType} #${row.targetId}`, reason: row.reason, createdAt: row.occurredAt,
    }))
  },

  changeReportStatus(token: string, id: string, status: Exclude<AdminReportStatus, 'new'>, reason: string) {
    return apiRequest<AdminReportRecord>(`/admin/reports/${encodeURIComponent(id)}/status`, {
      method: 'PATCH', token, body: { status, reason },
    })
  },

  setAccountLock(token: string, id: string, lock: boolean, reason: string) {
    return apiRequest(`/admin/accounts/${encodeURIComponent(id)}/${lock ? 'lock' : 'unlock'}`, {
      method: 'POST', token, body: { reason },
    })
  },

  hideContent(token: string, type: 'listings' | 'reviews', id: string, reason: string) {
    return apiRequest(`/admin/${type}/${encodeURIComponent(id)}/hide`, { method: 'POST', token, body: { reason } })
  },

  getStats(token: string, from: string, to: string, signal: AbortSignal) {
    const query = new URLSearchParams({ from, to })
    return apiRequest<AdminStats>(`/admin/stats?${query}`, { token, signal })
  },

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
