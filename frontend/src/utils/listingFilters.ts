import type { AmenitySummary, AreaSummary, Listing, ListingSearchParams } from '../types/api'

export const PRICE_PRESETS = [
  { label: 'Tất cả mức giá', minRent: '', maxRent: '' },
  { label: 'Dưới 2,5 triệu / tháng', minRent: '', maxRent: '2500000' },
  { label: '2,5 – 4 triệu / tháng', minRent: '2500000', maxRent: '4000000' },
  { label: 'Trên 4 triệu / tháng', minRent: '4000000', maxRent: '' },
] as const

export const SIZE_FILTER_OPTIONS = [
  { id: 'all', label: 'Tất cả diện tích', minM2: 0, maxM2: Infinity },
  { id: 'under20', label: 'Dưới 20 m²', minM2: 0, maxM2: 20 },
  { id: '20to30', label: '20 – 30 m²', minM2: 20, maxM2: 30 },
  { id: 'over30', label: 'Trên 30 m²', minM2: 30, maxM2: Infinity },
] as const

export type SizeFilterId = (typeof SIZE_FILTER_OPTIONS)[number]['id']

export type SortOrder = 'default' | 'price_asc' | 'price_desc'

export interface MapBoundsBox {
  south: number
  west: number
  north: number
  east: number
}

function positiveIntOrUndefined(raw: string | null): string | undefined {
  if (!raw) return undefined
  const trimmed = raw.trim()
  return /^\d+$/.test(trimmed) && Number(trimmed) > 0 ? trimmed : undefined
}

export function parseListingSearchParams(searchParams: URLSearchParams): ListingSearchParams {
  const areaId = positiveIntOrUndefined(searchParams.get('areaId'))
  const minRent = positiveIntOrUndefined(searchParams.get('minRent'))
  const maxRent = positiveIntOrUndefined(searchParams.get('maxRent'))
  const rawAmenities = searchParams.get('amenityIds')
  const validAmenities = rawAmenities
    ? rawAmenities
        .split(',')
        .map((id) => positiveIntOrUndefined(id))
        .filter((id): id is string => Boolean(id))
    : []

  return {
    roomType: searchParams.get("roomType") || undefined,
    areaId,
    minRent,
    maxRent,
    amenityIds: validAmenities.length > 0 ? validAmenities.join(',') : undefined,
  }
}

export function buildListingUrlSearchParams(filters: ListingSearchParams): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.roomType) params.set('roomType', filters.roomType)
  if (filters.areaId) params.set('areaId', filters.areaId)
  if (filters.minRent) params.set('minRent', filters.minRent)
  if (filters.maxRent) params.set('maxRent', filters.maxRent)
  if (filters.amenityIds) params.set('amenityIds', filters.amenityIds)
  return params
}

export function extractAvailableAreas(items: Listing[]): AreaSummary[] {
  const map = new Map<string, AreaSummary>()
  for (const item of items) {
    if (item.area && !map.has(item.area.id)) {
      map.set(item.area.id, item.area)
    }
  }
  return Array.from(map.values())
}

export function extractAvailableAmenities(items: Listing[]): AmenitySummary[] {
  const map = new Map<string, AmenitySummary>()
  for (const item of items) {
    for (const amenity of item.amenities ?? []) {
      if (!map.has(amenity.id)) {
        map.set(amenity.id, amenity)
      }
    }
  }
  return Array.from(map.values())
}

export function parseListingCoordinates(listing: Listing): [number, number] | null {
  if (listing.latitude === null || listing.longitude === null) return null
  const lat = Number(listing.latitude)
  const lng = Number(listing.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null
  return [lat, lng]
}

export function filterAndSortListings(
  items: Listing[],
  options: {
    keyword?: string
    sizeFilter?: SizeFilterId
    sortOrder?: SortOrder
    bounds?: MapBoundsBox | null
  },
): Listing[] {
  const query = options.keyword?.trim().toLowerCase() || ''
  const sizeOption =
    SIZE_FILTER_OPTIONS.find((item) => item.id === options.sizeFilter) ?? SIZE_FILTER_OPTIONS[0]

  const filtered = items.filter((listing) => {
    if (query) {
      const haystack = `${listing.title} ${listing.address} ${listing.area?.name ?? ''}`.toLowerCase()
      if (!haystack.includes(query)) return false
    }

    if (sizeOption.id !== 'all') {
      const size = Number(listing.sizeM2)
      if (!Number.isFinite(size)) return false
      if (sizeOption.id === 'under20' && !(size < 20)) return false
      if (sizeOption.id === '20to30' && !(size >= 20 && size <= 30)) return false
      if (sizeOption.id === 'over30' && !(size > 30)) return false
    }

    if (options.bounds) {
      const coords = parseListingCoordinates(listing)
      if (!coords) return false
      const [lat, lng] = coords
      if (
        lat < options.bounds.south ||
        lat > options.bounds.north ||
        lng < options.bounds.west ||
        lng > options.bounds.east
      ) {
        return false
      }
    }

    return true
  })

  if (options.sortOrder === 'price_asc') {
    return [...filtered].sort(
      (a, b) => Number(a.monthlyRentVnd) - Number(b.monthlyRentVnd),
    )
  }
  if (options.sortOrder === 'price_desc') {
    return [...filtered].sort(
      (a, b) => Number(b.monthlyRentVnd) - Number(a.monthlyRentVnd),
    )
  }

  return filtered
}
