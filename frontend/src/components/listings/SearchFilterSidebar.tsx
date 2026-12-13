import { useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown, RotateCcw, X } from 'lucide-react'
import type { AmenitySummary, AreaSummary, ListingSearchParams } from '../../types/api'
import { SIZE_FILTER_OPTIONS } from '../../utils/listingFilters'
import type { SizeFilterId } from '../../utils/listingFilters'

interface SearchFilterSidebarProps {
  availableAreas: AreaSummary[]
  availableAmenities: AmenitySummary[]
  filters: ListingSearchParams
  sizeFilter: SizeFilterId
  hasActiveFilter: boolean
  mobileOpen: boolean
  onCloseMobile: () => void
  onChangeApiFilters: (next: ListingSearchParams) => void
  onChangeSizeFilter: (next: SizeFilterId) => void
  onResetAll: () => void
}

const ROOM_TYPE_OPTIONS = ['Phòng trọ', 'Studio', 'Căn hộ mini', 'Ở ghép'] as const

const MAX_SLIDER_RENT = 10_000_000
const RENT_STEP = 500_000

const vndCompact = new Intl.NumberFormat('vi-VN')

function CollapsibleGroup({
  title,
  defaultOpen = true,
  children,
}: {
  title: string
  defaultOpen?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-t border-[#F1F5F9] py-4 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left text-[13.5px] font-bold text-[#0F172A]"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#64748B] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open ? <div className="mt-3">{children}</div> : null}
    </div>
  )
}

export function SearchFilterSidebar({
  availableAreas,
  availableAmenities,
  filters,
  sizeFilter,
  hasActiveFilter,
  mobileOpen,
  onCloseMobile,
  onChangeApiFilters,
  onChangeSizeFilter,
  onResetAll,
}: SearchFilterSidebarProps) {
  const hasAreas = availableAreas.length > 0
  const hasAmenities = availableAmenities.length > 0
  const selectedAmenities = filters.amenityIds ? filters.amenityIds.split(',').filter(Boolean) : []

  const committedMin = filters.minRent ? Number(filters.minRent) : 0
  const committedMax = filters.maxRent ? Number(filters.maxRent) : MAX_SLIDER_RENT

  const [draftMin, setDraftMin] = useState<number | null>(null)
  const [draftMax, setDraftMax] = useState<number | null>(null)

  const sliderMin = draftMin ?? Math.min(committedMin, MAX_SLIDER_RENT)
  const sliderMax = draftMax ?? Math.min(committedMax, MAX_SLIDER_RENT)

  const commitRentRange = (nextMin: number, nextMax: number) => {
    setDraftMin(null)
    setDraftMax(null)
    const minValid = nextMin > 0 ? String(nextMin) : undefined
    const maxValid = nextMax < MAX_SLIDER_RENT ? String(nextMax) : undefined
    onChangeApiFilters({
      ...filters,
      minRent: minValid,
      maxRent: maxValid,
    })
  }

  const toggleAmenity = (id: string) => {
    const next = selectedAmenities.includes(id)
      ? selectedAmenities.filter((item) => item !== id)
      : [...selectedAmenities, id]
    onChangeApiFilters({
      ...filters,
      amenityIds: next.length > 0 ? next.join(',') : undefined,
    })
  }

  const minPercent = Math.round((sliderMin / MAX_SLIDER_RENT) * 100)
  const maxPercent = Math.round((sliderMax / MAX_SLIDER_RENT) * 100)

  const sidebarBody = (
    <div>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-extrabold tracking-[-0.01em] text-[#0F172A]">Bộ lọc</h2>
        <button
          type="button"
          onClick={onResetAll}
          disabled={!hasActiveFilter}
          className="inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-semibold text-[#2457D6] transition-colors hover:bg-[#EFF6FF] disabled:cursor-not-allowed disabled:text-[#94A3B8] disabled:hover:bg-transparent"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Đặt lại</span>
        </button>
      </div>

      <CollapsibleGroup title="Khu vực">
        <label htmlFor="sidebar-area" className="sr-only">
          Chọn khu vực
        </label>
        <select
          id="sidebar-area"
          value={filters.areaId ?? ''}
          disabled={!hasAreas}
          onChange={(event) =>
            onChangeApiFilters({
              ...filters,
              areaId: event.target.value || undefined,
            })
          }
          className="h-10 w-full rounded-[10px] bg-[#F8FAFC] px-3 text-[13.5px] font-medium text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/25 disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
        >
          <option value="">{hasAreas ? 'Tất cả khu vực' : 'Chọn khu vực'}</option>
          {availableAreas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name}
            </option>
          ))}
        </select>
        {!hasAreas ? (
          <p className="mt-1.5 text-[12px] text-[#64748B]">Danh sách khu vực đang cập nhật.</p>
        ) : null}
      </CollapsibleGroup>

      <CollapsibleGroup title="Khoảng giá (VNĐ / tháng)">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#2457D6]">
            <span>{sliderMin === 0 ? '0 đ' : `${vndCompact.format(sliderMin)} đ`}</span>
            <span>
              {sliderMax >= MAX_SLIDER_RENT
                ? '10.000.000+ đ'
                : `${vndCompact.format(sliderMax)} đ`}
            </span>
          </div>

          <div className="relative flex h-6 items-center">
            <div className="h-1.5 w-full rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full bg-[#2457D6]"
                style={{
                  marginLeft: `${minPercent}%`,
                  width: `${Math.max(0, maxPercent - minPercent)}%`,
                }}
              />
            </div>

            <input
              type="range"
              min={0}
              max={MAX_SLIDER_RENT}
              step={RENT_STEP}
              value={sliderMin}
              aria-label="Giá thuê tối thiểu"
              onChange={(event) => {
                const val = Math.min(Number(event.target.value), sliderMax - RENT_STEP)
                setDraftMin(Math.max(0, val))
              }}
              onMouseUp={() => commitRentRange(sliderMin, sliderMax)}
              onTouchEnd={() => commitRentRange(sliderMin, sliderMax)}
              onKeyUp={() => commitRentRange(sliderMin, sliderMax)}
              className="pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#2457D6] [&::-webkit-slider-thumb]:shadow"
            />
            <input
              type="range"
              min={0}
              max={MAX_SLIDER_RENT}
              step={RENT_STEP}
              value={sliderMax}
              aria-label="Giá thuê tối đa"
              onChange={(event) => {
                const val = Math.max(Number(event.target.value), sliderMin + RENT_STEP)
                setDraftMax(Math.min(MAX_SLIDER_RENT, val))
              }}
              onMouseUp={() => commitRentRange(sliderMin, sliderMax)}
              onTouchEnd={() => commitRentRange(sliderMin, sliderMax)}
              onKeyUp={() => commitRentRange(sliderMin, sliderMax)}
              className="pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#2457D6] [&::-webkit-slider-thumb]:shadow"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="rent-min-input" className="block text-[11px] font-medium text-[#64748B]">
                Tối thiểu
              </label>
              <input
                id="rent-min-input"
                type="number"
                min={0}
                step={100000}
                placeholder="Từ"
                value={filters.minRent ?? ''}
                onChange={(event) =>
                  onChangeApiFilters({
                    ...filters,
                    minRent: event.target.value && Number(event.target.value) > 0
                      ? String(Math.floor(Number(event.target.value)))
                      : undefined,
                  })
                }
                className="mt-1 h-9 w-full rounded-[8px] bg-[#F8FAFC] px-2.5 text-[13px] font-medium text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/25"
              />
            </div>
            <div>
              <label htmlFor="rent-max-input" className="block text-[11px] font-medium text-[#64748B]">
                Tối đa
              </label>
              <input
                id="rent-max-input"
                type="number"
                min={0}
                step={100000}
                placeholder="Đến"
                value={filters.maxRent ?? ''}
                onChange={(event) =>
                  onChangeApiFilters({
                    ...filters,
                    maxRent: event.target.value && Number(event.target.value) > 0
                      ? String(Math.floor(Number(event.target.value)))
                      : undefined,
                  })
                }
                className="mt-1 h-9 w-full rounded-[8px] bg-[#F8FAFC] px-2.5 text-[13px] font-medium text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/25"
              />
            </div>
          </div>
        </div>
      </CollapsibleGroup>

      <CollapsibleGroup title="Diện tích">
        <div className="flex flex-wrap gap-1.5">
          {SIZE_FILTER_OPTIONS.map((option) => {
            const active = sizeFilter === option.id
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeSizeFilter(option.id)}
                className={`rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                  active
                    ? 'bg-[#2457D6] text-white'
                    : 'bg-[#F8FAFC] text-[#334155] hover:bg-[#EFF6FF] hover:text-[#2457D6]'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </CollapsibleGroup>

      <CollapsibleGroup title="Loại phòng" defaultOpen>
        <div className="space-y-2 opacity-60">
          {ROOM_TYPE_OPTIONS.map((type) => (
            <label key={type} className="flex cursor-not-allowed items-center gap-2.5 text-[13.5px] text-[#475569]">
              <input
                type="checkbox"
                disabled
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#2457D6]"
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-[12px] text-[#64748B]">Bộ lọc loại phòng tạm thời chưa khả dụng.</p>
      </CollapsibleGroup>

      <CollapsibleGroup title="Tiện ích" defaultOpen={hasAmenities}>
        {hasAmenities ? (
          <div className="space-y-2">
            {availableAmenities.map((amenity) => {
              const checked = selectedAmenities.includes(amenity.id)
              return (
                <label
                  key={amenity.id}
                  className="flex cursor-pointer items-center gap-2.5 text-[13.5px] text-[#334155] hover:text-[#0F172A]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAmenity(amenity.id)}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#2457D6]"
                  />
                  <span>{amenity.name}</span>
                </label>
              )
            })}
          </div>
        ) : (
          <p className="text-[12.5px] text-[#64748B]">Danh mục tiện ích hiện chưa khả dụng.</p>
        )}
      </CollapsibleGroup>
    </div>
  )

  return (
    <>
      <aside className="hidden rounded-[18px] bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] lg:sticky lg:top-[96px] lg:block">
        {sidebarBody}
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end bg-[#0F172A]/45 backdrop-blur-[2px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Bộ lọc tìm phòng"
        >
          <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-[20px] bg-white p-5 shadow-[0_-12px_36px_rgba(15,23,42,0.16)]">
            <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <span className="text-[16px] font-bold text-[#0F172A]">Bộ lọc nâng cao</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Đóng bộ lọc"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F8FAFC] text-[#475569]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {sidebarBody}

            <div className="mt-5 flex gap-3 border-t border-[#F1F5F9] pt-4">
              <button
                type="button"
                onClick={() => {
                  onResetAll()
                  onCloseMobile()
                }}
                className="h-11 flex-1 rounded-[12px] bg-[#F1F5F9] text-[14px] font-semibold text-[#0F172A]"
              >
                Đặt lại
              </button>
              <button
                type="button"
                onClick={onCloseMobile}
                className="h-11 flex-1 rounded-[12px] bg-[#2457D6] text-[14px] font-semibold text-white"
              >
                Xem kết quả
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
