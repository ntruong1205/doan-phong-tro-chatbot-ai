const vndFormatter = new Intl.NumberFormat('vi-VN')

export function formatRentVnd(value: string | number): string {
  const numeric = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numeric) || numeric <= 0) return 'Đang cập nhật'
  return `${vndFormatter.format(numeric)} đ`
}

export function formatSizeM2(value: string | number): string {
  const numeric = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numeric) || numeric <= 0) return '—'
  const rounded = Number.isInteger(numeric) ? String(numeric) : numeric.toFixed(1)
  return `${rounded} m²`
}

/**
 * Backend stores `images` as `objectKey` strings. Only direct http(s) URLs or
 * root-relative paths can be rendered directly until a media URL resolver exists.
 */
export function resolveRenderableImageUrl(objectKey?: string): string | null {
  if (!objectKey) return null
  const trimmed = objectKey.trim()
  if (/^[a-f0-9-]{36}\.webp$/.test(trimmed)) return '/api/v1/media/' + trimmed
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed
  }
  return null
}
