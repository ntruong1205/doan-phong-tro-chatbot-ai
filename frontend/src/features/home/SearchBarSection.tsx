import { useState } from 'react'
import { Banknote, BedDouble, MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import type { AmenitySummary, AreaSummary, ListingSearchParams } from '../../types/api'

interface SearchBarSectionProps {
  availableAreas: AreaSummary[]
  availableAmenities: AmenitySummary[]
  activeParams: ListingSearchParams
  onApply: (next: ListingSearchParams) => void
  onReset: () => void
}

const PRICE_PRESETS = [
  { label: 'Tất cả mức giá', minRent: '', maxRent: '' },
  { label: 'Dưới 2,5 triệu / tháng', minRent: '', maxRent: '2500000' },
  { label: '2,5 – 4 triệu / tháng', minRent: '2500000', maxRent: '4000000' },
  { label: 'Trên 4 triệu / tháng', minRent: '4000000', maxRent: '' },
] as const

export function SearchBarSection({
  availableAreas,
  availableAmenities,
  activeParams,
  onApply,
  onReset,
}: SearchBarSectionProps) {
  const [roomType, setRoomType] = useState(activeParams.roomType ?? '')
  const [areaId, setAreaId] = useState(activeParams.areaId ?? '')
  const [priceIndex, setPriceIndex] = useState(() => {
    const found = PRICE_PRESETS.findIndex(
      (preset) =>
        preset.minRent === (activeParams.minRent ?? '') &&
        preset.maxRent === (activeParams.maxRent ?? ''),
    )
    return found >= 0 ? found : 0
  })
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(() =>
    activeParams.amenityIds ? activeParams.amenityIds.split(',').filter(Boolean) : [],
  )
  const [showFilters, setShowFilters] = useState(false)

  const toggleAmenity = (id: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const preset = PRICE_PRESETS[priceIndex] ?? PRICE_PRESETS[0]
    onApply({
      roomType: roomType || undefined,
      areaId: areaId || undefined,
      minRent: preset.minRent || undefined,
      maxRent: preset.maxRent || undefined,
      amenityIds: selectedAmenities.length > 0 ? selectedAmenities.join(',') : undefined,
    })
    document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleClear = () => {
    setRoomType('')
    setAreaId('')
    setPriceIndex(0)
    setSelectedAmenities([])
    onReset()
  }

  const hasActiveFilter = Boolean(areaId || priceIndex > 0 || selectedAmenities.length > 0)
  const hasAreas = availableAreas.length > 0
  const hasAmenities = availableAmenities.length > 0

  return (
    <section
      id="search"
      aria-label="Tìm kiếm phòng trọ"
      className="roomie-container -mt-2 pb-6 pt-2 sm:pt-3"
    >
      <div
        data-aos="fade-up"
        className="rounded-[18px] bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)] sm:p-5"
      >
        <form
          onSubmit={handleSubmit}
          className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-[1.1fr_1.1fr_0.9fr_auto] lg:items-end"
        >
          <div>
            <label
              htmlFor="search-area"
              className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-[#475569]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#2457D6]" />
              <span>Khu vực</span>
            </label>
            <select
              id="search-area"
              value={areaId}
              disabled={!hasAreas}
              onChange={(event) => setAreaId(event.target.value)}
              className="h-12 w-full rounded-[12px] bg-[#F8FAFC] px-3.5 text-[14px] font-medium text-[#0F172A] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/25 disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
            >
              <option value="">{hasAreas ? 'Tất cả khu vực' : 'Chọn khu vực'}</option>
              {availableAreas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="search-price"
              className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-[#475569]"
            >
              <Banknote className="h-3.5 w-3.5 text-[#2457D6]" />
              <span>Khoảng giá</span>
            </label>
            <select
              id="search-price"
              value={priceIndex}
              onChange={(event) => setPriceIndex(Number(event.target.value))}
              className="h-12 w-full rounded-[12px] bg-[#F8FAFC] px-3.5 text-[14px] font-medium text-[#0F172A] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/25"
            >
              {PRICE_PRESETS.map((preset, index) => (
                <option key={preset.label} value={index}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="search-room-type"
              className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-[#475569]"
            >
              <BedDouble className="h-3.5 w-3.5 text-[#2457D6]" />
              <span>Loại phòng</span>
            </label>
            <select
              id="search-room-type" value={roomType} onChange={e => setRoomType(e.target.value)} className="h-12 w-full rounded-xl bg-slate-50 px-3 text-sm"><option value="">Tất cả loại phòng</option><option value="room">Phòng trọ</option><option value="studio">Studio</option><option value="apartment">Căn hộ mini</option><option value="shared">Ở ghép</option></select>
          </div>

          <div className="flex items-center gap-2.5 md:col-span-2 lg:col-span-1">
            <button
              type="button"
              disabled={!hasAmenities}
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              title={hasAmenities ? 'Lọc theo tiện ích' : 'Bộ lọc tiện ích tạm thời chưa khả dụng'}
              className={`inline-flex h-12 shrink-0 items-center gap-2 rounded-[12px] px-4 text-[14px] font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#94A3B8] ${
                showFilters || selectedAmenities.length > 0
                  ? 'bg-[#EFF6FF] text-[#2457D6]'
                  : 'bg-[#F8FAFC] text-[#334155] hover:bg-[#EFF6FF] hover:text-[#2457D6]'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>
                Tiện ích{selectedAmenities.length > 0 ? ` (${selectedAmenities.length})` : ''}
              </span>
            </button>

            <button
              type="submit"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#2457D6] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D46B3] lg:flex-none"
            >
              <Search className="h-4 w-4" />
              <span>Tìm phòng</span>
            </button>
          </div>
        </form>

        {showFilters && hasAmenities ? (
          <div className="mt-4 border-t border-[#F1F5F9] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-semibold text-[#0F172A]">Chọn tiện ích mong muốn</p>
              {hasActiveFilter ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2457D6] hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Đặt lại</span>
                </button>
              ) : null}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {availableAmenities.map((amenity) => {
                const active = selectedAmenities.includes(amenity.id)
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => toggleAmenity(amenity.id)}
                    className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                      active
                        ? 'bg-[#2457D6] text-white'
                        : 'bg-[#F8FAFC] text-[#334155] hover:bg-[#EFF6FF] hover:text-[#2457D6]'
                    }`}
                  >
                    {amenity.name}
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
