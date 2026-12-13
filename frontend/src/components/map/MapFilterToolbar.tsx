import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LayoutGrid, List, Map as MapIcon, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { AmenitySummary, AreaSummary, ListingSearchParams } from '../../types/api'
import { PRICE_PRESETS, SIZE_FILTER_OPTIONS } from '../../utils/listingFilters'
import type { SizeFilterId } from '../../utils/listingFilters'

interface MapFilterToolbarProps {
  availableAreas: AreaSummary[]
  availableAmenities: AmenitySummary[]
  filters: ListingSearchParams
  sizeFilter: SizeFilterId
  hasActiveFilter: boolean
  mobileView: 'list' | 'map'
  gridViewTarget: string
  onChangeMobileView: (view: 'list' | 'map') => void
  onChangeApiFilters: (next: ListingSearchParams) => void
  onChangeSizeFilter: (next: SizeFilterId) => void
  onResetAll: () => void
}

type PillMenuId = 'area' | 'price' | 'size' | 'roomType' | 'amenities' | null

export function MapFilterToolbar({
  availableAreas,
  availableAmenities,
  filters,
  sizeFilter,
  hasActiveFilter,
  mobileView,
  gridViewTarget,
  onChangeMobileView,
  onChangeApiFilters,
  onChangeSizeFilter,
  onResetAll,
}: MapFilterToolbarProps) {
  const [openMenu, setOpenMenu] = useState<PillMenuId>(null)
  const toolbarRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedAmenities = filters.amenityIds ? filters.amenityIds.split(',').filter(Boolean) : []
  const activePricePreset = PRICE_PRESETS.find(
    (preset) =>
      preset.minRent === (filters.minRent ?? '') &&
      preset.maxRent === (filters.maxRent ?? ''),
  )
  const activeAreaName = availableAreas.find((a) => a.id === filters.areaId)?.name
  const activeSizeLabel = SIZE_FILTER_OPTIONS.find((s) => s.id === sizeFilter)?.label

  const toggleMenu = (id: Exclude<PillMenuId, null>) => {
    setOpenMenu((prev) => (prev === id ? null : id))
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

  const pillClass = (active: boolean) =>
    `inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
      active
        ? 'bg-[#2457D6] text-white'
        : 'bg-white text-[#0F172A] shadow-[0_1px_4px_rgba(15,23,42,0.06)] hover:bg-[#EFF6FF] hover:text-[#2457D6]'
    }`

  return (
    <div
      ref={toolbarRef}
      className="relative z-30 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#0F172A]/[0.06] bg-[#F8FAFC] py-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        {/* Khu vực pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleMenu('area')}
            aria-expanded={openMenu === 'area'}
            className={pillClass(Boolean(filters.areaId))}
          >
            <span>{activeAreaName ?? 'Khu vực'}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {openMenu === 'area' ? (
            <div className="absolute left-0 top-11 z-40 w-[230px] rounded-[14px] bg-white p-2 shadow-[0_14px_34px_rgba(15,23,42,0.14)]">
              {availableAreas.length > 0 ? (
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeApiFilters({ ...filters, areaId: undefined })
                      setOpenMenu(null)
                    }}
                    className={`w-full rounded-[9px] px-3 py-2 text-left text-[13px] font-medium ${
                      !filters.areaId ? 'bg-[#EFF6FF] font-semibold text-[#2457D6]' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    Tất cả khu vực
                  </button>
                  {availableAreas.map((area) => (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => {
                        onChangeApiFilters({ ...filters, areaId: area.id })
                        setOpenMenu(null)
                      }}
                      className={`w-full rounded-[9px] px-3 py-2 text-left text-[13px] font-medium ${
                        filters.areaId === area.id
                          ? 'bg-[#EFF6FF] font-semibold text-[#2457D6]'
                          : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {area.name}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="p-2.5 text-[12.5px] text-[#64748B]">
                  Danh sách khu vực đang được cập nhật.
                </p>
              )}
            </div>
          ) : null}
        </div>

        {/* Khoảng giá pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleMenu('price')}
            aria-expanded={openMenu === 'price'}
            className={pillClass(Boolean(filters.minRent || filters.maxRent))}
          >
            <span>
              {filters.minRent || filters.maxRent
                ? activePricePreset?.label ?? 'Khoảng giá tùy chỉnh'
                : 'Khoảng giá'}
            </span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {openMenu === 'price' ? (
            <div className="absolute left-0 top-11 z-40 w-[260px] rounded-[14px] bg-white p-3 shadow-[0_14px_34px_rgba(15,23,42,0.14)]">
              <div className="space-y-1">
                {PRICE_PRESETS.map((preset) => {
                  const active =
                    preset.minRent === (filters.minRent ?? '') &&
                    preset.maxRent === (filters.maxRent ?? '')
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        onChangeApiFilters({
                          ...filters,
                          minRent: preset.minRent || undefined,
                          maxRent: preset.maxRent || undefined,
                        })
                        setOpenMenu(null)
                      }}
                      className={`w-full rounded-[9px] px-3 py-2 text-left text-[13px] font-medium ${
                        active ? 'bg-[#EFF6FF] font-semibold text-[#2457D6]' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}
        </div>

        {/* Diện tích pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleMenu('size')}
            aria-expanded={openMenu === 'size'}
            className={pillClass(sizeFilter !== 'all')}
          >
            <span>{sizeFilter !== 'all' ? activeSizeLabel : 'Diện tích'}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {openMenu === 'size' ? (
            <div className="absolute left-0 top-11 z-40 w-[210px] rounded-[14px] bg-white p-2 shadow-[0_14px_34px_rgba(15,23,42,0.14)]">
              {SIZE_FILTER_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    onChangeSizeFilter(option.id)
                    setOpenMenu(null)
                  }}
                  className={`w-full rounded-[9px] px-3 py-2 text-left text-[13px] font-medium ${
                    sizeFilter === option.id
                      ? 'bg-[#EFF6FF] font-semibold text-[#2457D6]'
                      : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Loại phòng pill (prepared) */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => toggleMenu('roomType')}
            aria-expanded={openMenu === 'roomType'}
            className={pillClass(!!filters.roomType)}
          >
            <span>Loại phòng</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {openMenu === 'roomType' ? (
            <div className="absolute left-0 top-11 z-40 w-[230px] rounded-[14px] bg-white p-3 shadow-[0_14px_34px_rgba(15,23,42,0.14)]">
              <select aria-label="Loại phòng" className="w-full rounded-xl border border-slate-200 bg-white p-2 text-sm" value={filters.roomType ?? ''} onChange={e => onChangeApiFilters({...filters, roomType: e.target.value || undefined})}><option value="">Tất cả loại phòng</option><option value="room">Phòng trọ</option><option value="studio">Studio</option><option value="apartment">Căn hộ mini</option><option value="shared">Ở ghép</option></select>
            </div>
          ) : null}
        </div>

        {/* Tiện ích pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleMenu('amenities')}
            aria-expanded={openMenu === 'amenities'}
            className={pillClass(selectedAmenities.length > 0)}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>
              Tiện ích{selectedAmenities.length > 0 ? ` (${selectedAmenities.length})` : ''}
            </span>
          </button>

          {openMenu === 'amenities' ? (
            <div className="absolute left-0 top-11 z-40 w-[250px] rounded-[14px] bg-white p-3 shadow-[0_14px_34px_rgba(15,23,42,0.14)]">
              {availableAmenities.length > 0 ? (
                <div className="space-y-2">
                  {availableAmenities.map((amenity) => {
                    const checked = selectedAmenities.includes(amenity.id)
                    return (
                      <label
                        key={amenity.id}
                        className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#0F172A]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAmenity(amenity.id)}
                          className="h-4 w-4 rounded accent-[#2457D6]"
                        />
                        <span>{amenity.name}</span>
                      </label>
                    )
                  })}
                </div>
              ) : (
                <p className="text-[12.5px] text-[#64748B]">
                  Danh mục tiện ích hiện chưa khả dụng.
                </p>
              )}
            </div>
          ) : null}
        </div>

        {hasActiveFilter ? (
          <button
            type="button"
            onClick={() => {
              onResetAll()
              setOpenMenu(null)
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3.5 text-[12.5px] font-semibold text-[#2457D6] hover:bg-[#DBEAFE]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại</span>
          </button>
        ) : null}
      </div>

      {/* Right actions: Mobile switcher + Grid view link */}
      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-full bg-white p-1 shadow-[0_1px_4px_rgba(15,23,42,0.06)] lg:hidden">
          <button
            type="button"
            onClick={() => onChangeMobileView('list')}
            className={`inline-flex h-7 items-center gap-1 rounded-full px-3 text-[12px] font-semibold ${
              mobileView === 'list' ? 'bg-[#2457D6] text-white' : 'text-[#475569]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Danh sách</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMobileView('map')}
            className={`inline-flex h-7 items-center gap-1 rounded-full px-3 text-[12px] font-semibold ${
              mobileView === 'map' ? 'bg-[#2457D6] text-white' : 'text-[#475569]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>Bản đồ</span>
          </button>
        </div>

        <Link
          to={gridViewTarget}
          className="inline-flex h-9 items-center gap-2 rounded-full bg-[#0F172A] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#1E293B]"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span>Danh sách phòng</span>
        </Link>
      </div>
    </div>
  )
}
