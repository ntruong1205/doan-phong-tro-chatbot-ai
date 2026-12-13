/**
 * API contract types aligned with backend/openapi.yaml and
 * backend/src/listings/listings.service.ts + backend/src/auth/*
 */

export const UserRole = {
  Student: 'student',
  Landlord: 'landlord',
  Admin: 'admin',
} as const

export type UserRole = (typeof UserRole)[keyof typeof UserRole]

export const RegisterRole = {
  Student: 'student',
  Landlord: 'landlord',
} as const

export type RegisterRole = (typeof RegisterRole)[keyof typeof RegisterRole]

export const ListingStatus = {
  Draft: 'draft',
  PendingReview: 'pending_review',
  Approved: 'approved',
  Rejected: 'rejected',
} as const

export type ListingStatus = (typeof ListingStatus)[keyof typeof ListingStatus]

export interface User {
  displayName?: string
  id: string
  role: UserRole
}

export interface Credentials {
  email: string
  password: string
}

export interface RegistrationPayload {
  email: string
  password: string
  role: RegisterRole
}

export interface LoginResult {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: User
}

export interface AreaSummary {
  id: string
  code: string
  name: string
}

export interface AmenitySummary {
  id: string
  code: string
  name: string
}

export interface Listing {
  imageKeys?: string[]
  roomType?: string | null
  rejectionReason?: string | null
  id: string
  ownerId?: string
  version: number
  status: ListingStatus
  hidden?: boolean
  available?: boolean
  title: string
  description: string
  area?: AreaSummary
  monthlyRentVnd: string
  sizeM2: string
  address: string
  latitude: string | null
  longitude: string | null
  images: string[]
  amenities?: AmenitySummary[]
  contact?: string
}

export interface ListingInput {
  roomType?: string
  draftId?: string
  areaId: number
  title: string
  description: string
  monthlyRentVnd: number
  sizeM2: number
  address: string
  latitude?: number | null
  longitude?: number | null
  contact: string
  imageKeys?: string[]
  amenityIds?: number[]
}

export type ListingPatch = Partial<ListingInput>

export interface ListingResult {
  id: string
  version: number
  status: ListingStatus
  public?: boolean
}

export interface ListingSearchParams {
  roomType?: string
  q?: string
  bounds?: string
  page?: string
  pageSize?: string
  minSize?: string
  maxSize?: string
  sort?: string
  areaId?: string
  minRent?: string
  maxRent?: string
  amenityIds?: string
}

export interface ValidationErrorDetail {
  field: string
  issue: string
}

export interface ApiErrorPayload {
  error: {
    code: string
    message: string
    requestId: string
    details?: ValidationErrorDetail[]
  }
}
