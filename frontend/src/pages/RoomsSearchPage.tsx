import { useCatalogs } from '../hooks/useCatalogs'
import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Inbox,
  LayoutGrid,
  List,
  Map as MapIcon,
  RefreshCw,
  Search,
  ServerOff,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { SearchFilterSidebar } from '../components/listings/SearchFilterSidebar'
import { SearchRoomCard } from '../components/listings/SearchRoomCard'
import { usePublicListings } from '../hooks/usePublicListings'
import type { ListingSearchParams } from '../types/api'
import { formatRentVnd } from '../utils/format'
import {
  buildListingUrlSearchParams,
  filterAndSortListings,
  parseListingSearchParams,
  SIZE_FILTER_OPTIONS,
} from '../utils/listingFilters'
import type { SizeFilterId, SortOrder } from '../utils/listingFilters'

export function RoomsSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseListingSearchParams(searchParams), [searchParams])


  const [keywordInput, setKeywordInput] = useState('')
  const [appliedKeyword, setAppliedKeyword] = useState('')
  const [sizeFilter, setSizeFilter] = useState<SizeFilterId>('all')
  const [sortOrder, setSortOrder] = useState<SortOrder>('default')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  const { availableAreas, availableAmenities } = useCatalogs()
  const sizes = sizeFilter === 'under20' ? {maxSize:'19.99'} : sizeFilter === '20to30' ? {minSize:'20',maxSize:'30'} : sizeFilter === 'over30' ? {minSize:'30.01'} : {}
  const key = JSON.stringify([filters, sizeFilter, appliedKeyword, sortOrder])
  const [cursor, setCursor] = useState({ key, page: 1 })
  const page = cursor.key === key ? cursor.page : 1
  const { items, state, reload } = usePublicListings({...filters, ...sizes, q: appliedKeyword,
    page: String(page), pageSize: '12', sort: sortOrder === 'default' ? undefined : sortOrder })
  const displayedItems = useMemo(
    () =>
      filterAndSortListings(items, {

        sizeFilter,
        sortOrder,
      }),
    [items, sizeFilter, sortOrder],
  )

  const selectedAmenityIds = useMemo(
    () => (filters.amenityIds ? filters.amenityIds.split(',').filter(Boolean) : []),
    [filters.amenityIds],
  )

  const hasActiveFilter = Boolean(
    filters.roomType || filters.areaId ||
      filters.minRent ||
      filters.maxRent ||
      selectedAmenityIds.length > 0 ||
      sizeFilter !== 'all' ||
      appliedKeyword.trim(),
  )

  const handleApiFiltersChange = (next: ListingSearchParams) => {
    setSearchParams(buildListingUrlSearchParams(next), { replace: true })
  }

  const handleResetAll = () => {
    setKeywordInput('')
    setAppliedKeyword('')
    setSizeFilter('all')
    setSortOrder('default')
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setAppliedKeyword(keywordInput.trim())
  }

  const activeChips: Array<{ id: string; label: string; onRemove: () => void }> = []
  if (appliedKeyword.trim()) {
    activeChips.push({
      id: 'keyword',
      label: `Từ khóa: "${appliedKeyword.trim()}"`,
      onRemove: () => {
        setKeywordInput('')
        setAppliedKeyword('')
      },
    })
  }
  if (filters.areaId) {
    const areaLabel =
      availableAreas.find((area) => area.id === filters.areaId)?.name ?? `Khu vực #${filters.areaId}`
    activeChips.push({
      id: 'area',
      label: areaLabel,
      onRemove: () => handleApiFiltersChange({ ...filters, areaId: undefined }),
    })
  }
  if (filters.minRent) {
    activeChips.push({
      id: 'minRent',
      label: `Từ ${formatRentVnd(filters.minRent)}`,
      onRemove: () => handleApiFiltersChange({ ...filters, minRent: undefined }),
    })
  }
  if (filters.maxRent) {
    activeChips.push({
      id: 'maxRent',
      label: `Đến ${formatRentVnd(filters.maxRent)}`,
      onRemove: () => handleApiFiltersChange({ ...filters, maxRent: undefined }),
    })
  }
  if (sizeFilter !== 'all') {
    const label = SIZE_FILTER_OPTIONS.find((item) => item.id === sizeFilter)?.label ?? ''
    activeChips.push({
      id: 'size',
      label,
      onRemove: () => setSizeFilter('all'),
    })
  }
  for (const amenityId of selectedAmenityIds) {
    const name =
      availableAmenities.find((item) => item.id === amenityId)?.name ?? `Tiện ích #${amenityId}`
    activeChips.push({
      id: `amenity-${amenityId}`,
      label: name,
      onRemove: () => {
        const rest = selectedAmenityIds.filter((id) => id !== amenityId)
        handleApiFiltersChange({
          ...filters,
          amenityIds: rest.length > 0 ? rest.join(',') : undefined,
        })
      },
    })
  }

  const mapTarget = searchParams.toString() ? `/map?${searchParams.toString()}` : '/map'
  const effectiveState =
    state === 'ready' && displayedItems.length === 0 ? 'empty' : state

  return (
    <div className="roomie-container-wide min-h-[calc(100vh-180px)] pb-14 pt-5 sm:pt-6">
      {/* 1. Light-blue Architectural Search Hero */}
      <section className="relative overflow-hidden rounded-[20px] border border-[#DBEAFE] bg-gradient-to-br from-[#EFF6FF] via-[#F5F9FF] to-[#DBEAFE]/75 px-5 py-4 text-[#0F172A] sm:px-7 sm:py-5">
        {/* Minimalist architectural line-art on the right */}
        <svg
          className="pointer-events-none absolute -right-4 top-0 hidden h-full w-[300px] text-[#2457D6]/[0.11] md:block"
          viewBox="0 0 300 180"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M40 168V84L110 34L180 84V168M154 168V58L222 18L288 58V168"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="86" y="102" width="22" height="26" rx="3" stroke="currentColor" strokeWidth="1.75" />
          <rect x="116" y="102" width="22" height="26" rx="3" stroke="currentColor" strokeWidth="1.75" />
          <rect x="206" y="78" width="24" height="28" rx="3" stroke="currentColor" strokeWidth="1.75" />
          <rect x="206" y="118" width="24" height="28" rx="3" stroke="currentColor" strokeWidth="1.75" />
          <path d="M16 168H292" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <div className="relative z-10 max-w-[760px]">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
            Khám phá phòng trọ
          </p>
          <h1 className="mt-1 text-[22px] font-extrabold tracking-[-0.03em] leading-tight text-[#0F172A] sm:text-[27px]">
            Tìm không gian sống của riêng bạn.
          </h1>
          <p className="mt-1 text-[13.5px] text-[#475569]">
            Lọc nhanh theo khu vực, ngân sách, diện tích và khám phá từng căn phòng rõ ràng thông tin.
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="relative z-10 mt-3.5 flex max-w-[780px] flex-col gap-2 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <label htmlFor="rooms-keyword-input" className="sr-only">
              Nhập khu vực, địa chỉ hoặc tên phòng
            </label>
            <input
              id="rooms-keyword-input"
              type="text"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              placeholder="Nhập khu vực, địa chỉ hoặc tên phòng..."
              className="h-11 w-full rounded-[12px] border border-[#CBD5E1]/85 bg-white pl-11 pr-10 text-[14px] font-medium text-[#0F172A] shadow-[0_4px_14px_rgba(15,23,42,0.04)] placeholder:text-[#94A3B8] focus:border-[#2457D6] focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
            />
            {keywordInput ? (
              <button
                type="button"
                aria-label="Xóa từ khóa"
                onClick={() => {
                  setKeywordInput('')
                  setAppliedKeyword('')
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[12px] bg-[#2457D6] px-6 text-[14px] font-semibold text-white shadow-[0_4px_12px_rgba(36,87,214,0.2)] transition-colors hover:bg-[#1D46B3]"
          >
            <span>Tìm phòng</span>
          </button>
        </form>
      </section>

      {/* 2. Sidebar + Results Grid/List */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[290px_1fr] lg:items-start">
        <SearchFilterSidebar
          availableAreas={availableAreas}
          availableAmenities={availableAmenities}
          filters={filters}
          sizeFilter={sizeFilter}
          hasActiveFilter={hasActiveFilter}
          mobileOpen={mobileFilterOpen}
          onCloseMobile={() => setMobileFilterOpen(false)}
          onChangeApiFilters={handleApiFiltersChange}
          onChangeSizeFilter={setSizeFilter}
          onResetAll={handleResetAll}
        />

        <div>
          {/* 3. Results Toolbar */}
          <div className="flex flex-col gap-3.5 rounded-[16px] bg-white p-4 shadow-[0_4px_18px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#EFF6FF] px-3.5 text-[13.5px] font-semibold text-[#2457D6] lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Bộ lọc</span>
              </button>

              <div>
                <h2 className="text-[17px] font-bold tracking-[-0.01em] text-[#0F172A]">
                  Khám phá phòng trọ
                </h2>
                {effectiveState === 'loading' ||
                effectiveState === 'ready' ||
                effectiveState === 'empty' ? (
                  <p className="text-[13px] text-[#64748B]">
                    {effectiveState === 'loading'
                      ? 'Đang tìm phòng phù hợp...'
                      : `${displayedItems.length} phòng phù hợp`}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="rooms-sort-select" className="sr-only">
                Sắp xếp kết quả
              </label>
              <select
                id="rooms-sort-select"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value as SortOrder)}
                className="h-10 rounded-[10px] bg-[#F8FAFC] px-3 text-[13px] font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2457D6]/25"
              >
                <option value="default">Sắp xếp: Mặc định</option>
                <option value="price_asc">Giá: Thấp đến cao</option>
                <option value="price_desc">Giá: Cao đến thấp</option>
              </select>

              <div
                className="inline-flex rounded-[10px] bg-[#F8FAFC] p-1"
                role="group"
                aria-label="Chế độ hiển thị"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Hiển thị dạng lưới"
                  aria-pressed={viewMode === 'grid'}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-[7px] transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#2457D6] shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="Hiển thị dạng danh sách"
                  aria-pressed={viewMode === 'list'}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-[7px] transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-[#2457D6] shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              <Link
                to={mapTarget}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#0F172A] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#1E293B]"
              >
                <MapIcon className="h-4 w-4" />
                <span>Xem bản đồ</span>
              </Link>
            </div>
          </div>

          {/* Active filter chips */}
          {activeChips.length > 0 ? (
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-[12.5px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
                >
                  <span>{chip.label}</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetAll}
                className="px-2 py-1 text-[12.5px] font-semibold text-[#64748B] hover:text-[#0F172A]"
              >
                Xóa tất cả
              </button>
            </div>
          ) : null}

          {/* 4 & 5. Results / States */}
          <div className="mt-5">
            {effectiveState === 'loading' ? (
              viewMode === 'grid' ? (
                <div
                  className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
                  aria-label="Đang tải danh sách phòng"
                >
                  {[0, 1, 2, 3, 4, 5].map((skeleton) => (
                    <div key={skeleton} className="overflow-hidden rounded-[16px] bg-white p-4">
                      <div className="aspect-[16/10] animate-pulse rounded-[12px] bg-[#E2E8F0]" />
                      <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-[#E2E8F0]" />
                      <div className="mt-3 h-5 w-4/5 animate-pulse rounded bg-[#E2E8F0]" />
                      <div className="mt-5 h-5 w-1/3 animate-pulse rounded bg-[#EFF6FF]" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4" aria-label="Đang tải danh sách phòng">
                  {[0, 1, 2].map((skeleton) => (
                    <div
                      key={skeleton}
                      className="flex flex-col gap-4 rounded-[16px] bg-white p-4 sm:flex-row"
                    >
                      <div className="h-[160px] w-full animate-pulse rounded-[12px] bg-[#E2E8F0] sm:w-[250px]" />
                      <div className="flex-1 space-y-3 py-2">
                        <div className="h-4 w-1/3 animate-pulse rounded bg-[#E2E8F0]" />
                        <div className="h-6 w-3/4 animate-pulse rounded bg-[#E2E8F0]" />
                        <div className="h-4 w-1/2 animate-pulse rounded bg-[#EFF6FF]" />
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : null}

            {effectiveState === 'ready' ? (
              viewMode === 'grid' ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {displayedItems.map((listing) => (
                    <SearchRoomCard key={listing.id} listing={listing} viewMode="grid" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedItems.map((listing) => (
                    <SearchRoomCard key={listing.id} listing={listing} viewMode="list" />
                  ))}
                </div>
              )
            ) : null}

            {(page > 1 || items.length === 12) && <div className="mt-5 flex items-center justify-center gap-4 text-sm">
              <button disabled={page === 1} onClick={() => setCursor({key,page:page-1})} className="rounded-xl bg-blue-50 p-3 text-blue-700 disabled:opacity-40">Trang trước</button>
              <span>Trang {page}</span>
              <button disabled={items.length < 12} onClick={() => setCursor({key,page:page+1})} className="rounded-xl bg-blue-50 p-3 text-blue-700 disabled:opacity-40">Trang sau</button>
            </div>}
            {effectiveState === 'empty' ? (
              <div
                role="status"
                className="flex flex-col items-center justify-center rounded-[16px] bg-white px-6 py-12 text-center shadow-[0_4px_18px_rgba(15,23,42,0.04)]"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
                  <Inbox className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[16.5px] font-bold text-[#0F172A]">
                  Chưa có phòng phù hợp
                </h3>
                <p className="mt-1.5 max-w-[420px] text-[13.5px] text-[#64748B]">
                  {hasActiveFilter
                    ? 'Hãy thử nới rộng khoảng giá, đổi diện tích hoặc xóa bớt tiêu chí lọc để xem thêm kết quả.'
                    : 'Hiện chưa có phòng trọ nào được hiển thị trên hệ thống.'}
                </p>
                <div className="mt-5">
                  {hasActiveFilter ? (
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="inline-flex h-10 items-center rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
                    >
                      Đặt lại bộ lọc
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={reload}
                      className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#EFF6FF] px-5 text-[13.5px] font-semibold text-[#2457D6] hover:bg-[#DBEAFE]"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span>Thử lại</span>
                    </button>
                  )}
                </div>
              </div>
            ) : null}

            {effectiveState === 'unavailable' || effectiveState === 'error' ? (
              <div
                role="alert"
                className="flex flex-col items-start justify-between gap-4 rounded-[16px] bg-white px-6 py-6 shadow-[0_4px_18px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3.5 sm:items-center">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
                    {effectiveState === 'unavailable' ? (
                      <ServerOff className="h-5 w-5" />
                    ) : (
                      <AlertCircle className="h-5 w-5" />
                    )}
                  </span>
                  <div>
                    <h3 className="text-[15.5px] font-bold text-[#0F172A]">
                      {effectiveState === 'unavailable'
                        ? 'Hệ thống phòng trọ tạm thời gián đoạn'
                        : 'Chưa thể tải danh sách phòng'}
                    </h3>
                    <p className="mt-0.5 text-[13.5px] text-[#64748B]">
                      Vui lòng thử lại sau ít phút trong khi hệ thống kết nối lại dữ liệu.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={reload}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-[#2457D6] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Thử lại</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
