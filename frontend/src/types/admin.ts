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
export type AdminReportStatus = 'new' | 'processing' | 'resolved'

export interface AdminReportRecord {
  id: string
  targetType: AdminReportTarget
  targetTitle: string
  reporterEmail?: string
  reason: string
  description: string
  status: AdminReportStatus
  resolutionNote?: string
  createdAt: string
  updatedAt?: string
}

export interface AdminReviewRecord {
  id: string
  listingId: string
  listingTitle: string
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
  | 'lock_user'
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
