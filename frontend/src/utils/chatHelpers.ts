import type { ListingSearchParams } from '../types/api'
import { buildListingUrlSearchParams } from './listingFilters'

export interface SuggestedPromptItem {
  category: string
  text: string
}

export const ROOMIE_AI_SUGGESTED_PROMPTS: readonly SuggestedPromptItem[] = [
  {
    category: 'Ngân sách',
    text: 'Phòng dưới 3,5 triệu/tháng',
  },
  {
    category: 'Vị trí',
    text: 'Gần ĐH Bách Khoa Quận 10',
  },
  {
    category: 'Tiện ích',
    text: 'Có máy lạnh và chỗ để xe',
  },
  {
    category: 'Kinh nghiệm',
    text: 'Lưu ý hợp đồng & tiền cọc',
  },
]

function parseMillionsToVnd(raw: string): number | null {
  const normalized = raw.replace(',', '.').trim()
  const numeric = Number(normalized)
  if (!Number.isFinite(numeric) || numeric <= 0 || numeric > 50) return null
  return Math.round(numeric * 1_000_000)
}

/**
 * Extracts valid numeric rent bounds (minRent/maxRent) from Vietnamese user query text
 * when redirecting to /rooms fallback. Never fabricates areaId or amenityIds.
 */
export function extractValidRentFiltersFromText(text: string): ListingSearchParams {
  const lower = text.toLowerCase()

  const rangeMatch = lower.match(
    /(?:từ|khoảng)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)?\s*(?:đến|tới|-|–)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/,
  )
  if (rangeMatch) {
    const min = parseMillionsToVnd(rangeMatch[1])
    const max = parseMillionsToVnd(rangeMatch[2])
    if (min && max && max >= min) {
      return { minRent: String(min), maxRent: String(max) }
    }
  }

  const maxMatch = lower.match(/(?:dưới|tối đa|không quá|<=|<)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/)
  if (maxMatch) {
    const max = parseMillionsToVnd(maxMatch[1])
    if (max) return { maxRent: String(max) }
  }

  const minMatch = lower.match(/(?:trên|từ|tối thiểu|>=|>)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/)
  if (minMatch) {
    const min = parseMillionsToVnd(minMatch[1])
    if (min) return { minRent: String(min) }
  }

  return {}
}

export function buildRoomsFallbackUrl(filters?: ListingSearchParams): string {
  if (!filters) return '/rooms'
  const query = buildListingUrlSearchParams(filters).toString()
  return query ? `/rooms?${query}` : '/rooms'
}
