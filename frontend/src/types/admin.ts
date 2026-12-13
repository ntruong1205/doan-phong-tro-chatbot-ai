import type { ListingStatus, UserRole } from './api'

export type AdminTimeRange = '7d' | '30d' | '90d'
export type AdminAnalyticsRange = AdminTimeRange | 'month'

export interface AdminActivityPoint {
  date: string
  listings: number
  approved: number
}

export interface AdminKpiSet {
  totalUsers: number
  totalListings: number
  pendingModeration: number
  openReports: number
  usersTrend: string
  listingsTrend: string
  reportsTrend: string
}

export interface AdminModerationPreviewItem {
  id: string
  versionId: string
  ownerId?: string
  ownerName?: string
  version: number
  status: ListingStatus
  title: string
  description: string
  area?: { id: string; code: string; name: string }
  monthlyRentVnd: string
  sizeM2: string
  address: string
  latitude: string | null
  longitude: string | null
  images: string[]
  amenities?: { id: string; code: string; name: string }[]
  contact?: string
  submittedAt?: string
  changeSummary?: string
}

export interface AdminListingRecord {
  id: string
  ownerId?: string
  ownerName?: string
  version: number
  status: ListingStatus
  hidden: boolean
  available: boolean
  public?: boolean
  title: string
  description: string
  area?: { id: string; code: string; name: string }
  monthlyRentVnd: string
  sizeM2: string
  address: string
  latitude: string | null
  longitude: string | null
  images: string[]
  contact?: string
  updatedAt?: string
}

export type AdminAccountStatus = 'active' | 'locked'

export interface AdminUserRecord {
  id: string
  fullName?: string
  email: string
  phone?: string
  role: UserRole
  status: AdminAccountStatus
  listingsCount?: number
  createdAt: string
  lockReason?: string
}

export type AdminReportTarget = 'listing' | 'review'
export type AdminReportStatus = 'new' | 'in_progress' | 'resolved'

export interface AdminReportRecord {
  id: string
  targetType: AdminReportTarget
  targetId?: string
  targetTitle: string
  reporterEmail?: string
  reason: string
  description?: string
  status: AdminReportStatus
  resolutionNote?: string
  createdAt: string
  updatedAt?: string
}

export interface AdminReviewRecord {
  id: string
  listingId: string
  listingTitle: string
  authorId?: string
  authorName?: string
  rating: number
  comment: string
  hidden: boolean
  hiddenReason?: string
  createdAt: string
}

export interface AdminChartDatum {
  label: string
  value: number
  secondaryValue?: number
}

export type AdminAuditAction =
  | 'approve_listing'
  | 'reject_listing'
  | 'hide_listing'
  | 'lock_account'
  | 'unlock_account'
  | 'change_report_status'
  | 'hide_review'

export interface AdminAuditLogRecord {
  id: string
  actor: string
  action: AdminAuditAction
  actionLabel: string
  target: string
  reason?: string
  createdAt: string
}

export interface AdminStats {
  activity: { day: string; listings: number; approved: number }[]
  totalAccounts: number
  priceDistribution: { band: string; count: number }[]
  contactViews: number
  period: { from: string; to: string }
  listingCounts: Array<{ areaId: string; areaName: string; status: string; count: number }>
  roomPrices: { sampleSize: number; averageVnd: number | null }
  interactions: { saveCount: number; contactCount: number }
  reportCounts: Array<{ status: AdminReportStatus; count: number }>
  reviewTime: { sampleSize: number; averageSeconds: number | null }
  chatUsage: { status: 'available'; count: number } | { status: 'unavailable'; count: null }
}

export interface AdminProfilePreviewInfo {
  fullName: string
  email: string
  roleLabel: string
  department: string
  lastLoginAt: string
}

export interface AdminPreviewFixtures {
  profile: AdminProfilePreviewInfo
  kpisByRange: Record<AdminTimeRange, AdminKpiSet>
  activityByRange: Record<AdminTimeRange, AdminActivityPoint[]>
  pendingModeration: AdminModerationPreviewItem[]
  listings: AdminListingRecord[]
  users: AdminUserRecord[]
  reports: AdminReportRecord[]
  reviews: AdminReviewRecord[]
  analyticsByRange: Record<AdminAnalyticsRange, Record<string, AdminChartDatum[]>>
  auditLogs: AdminAuditLogRecord[]
}
