import { useCatalogs } from '../hooks/useCatalogs'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, Inbox, RefreshCw, ServerOff } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { MapFilterToolbar } from '../components/map/MapFilterToolbar'
import { MapListingCard } from '../components/map/MapListingCard'
import { RoomMap } from '../components/map/RoomMap'
import { usePublicListings } from '../hooks/usePublicListings'
import type { ListingSearchParams } from '../types/api'
import {
  buildListingUrlSearchParams,
  filterAndSortListings,
  parseListingCoordinates,
  parseListingSearchParams,
} from '../utils/listingFilters'
import type { MapBoundsBox, SizeFilterId } from '../utils/listingFilters'

export function MapPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseListingSearchParams(searchParams), [searchParams])


  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mobileView, setMobileView] = useState<'list' | 'map'>('map')
  const [sizeFilter, setSizeFilter] = useState<SizeFilterId>('all')
  const [boundsFilter, setBoundsFilter] = useState<MapBoundsBox | null>(null)
  const [boundsEmptyDataNotice, setBoundsEmptyDataNotice] = useState(false)

  const listContainerRef = useRef<HTMLDivElement | null>(null)

  const { availableAreas, availableAmenities } = useCatalogs()
  const sizes = sizeFilter === 'under20' ? {maxSize:'19.99'} : sizeFilter === '20to30' ? {minSize:'20',maxSize:'30'} : sizeFilter === 'over30' ? {minSize:'30.01'} : {}
  const bounds = boundsFilter ? [boundsFilter.west,boundsFilter.south,boundsFilter.east,boundsFilter.north].join(',') : undefined
  const { items, state, reload } = usePublicListings({...filters, ...sizes, bounds, pageSize: '100'})
  const displayedItems = useMemo(
    () =>
      filterAndSortListings(items, {
        sizeFilter,
        bounds: boundsFilter,
      }),
    [items, sizeFilter, boundsFilter],
  )

  const hasActiveFilter = Boolean(
    filters.roomType || filters.areaId ||
      filters.minRent ||
      filters.maxRent ||
      filters.amenityIds ||
      sizeFilter !== 'all' ||
      boundsFilter,
  )

  useEffect(() => {
    if (!selectedId || !listContainerRef.current) return
    const el = listContainerRef.current.querySelector<HTMLElement>(
      `[data-listing-id="${CSS.escape(selectedId)}"]`,
    )
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selectedId])

  const handleApiFiltersChange = (next: ListingSearchParams) => {
    setSelectedId(null)
    setBoundsFilter(null)
    setBoundsEmptyDataNotice(false)
    setSearchParams(buildListingUrlSearchParams(next), { replace: true })
  }

  const handleResetAll = () => {
    setSelectedId(null)
    setSizeFilter('all')
    setBoundsFilter(null)
    setBoundsEmptyDataNotice(false)
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  const handleSearchBounds = (bounds: MapBoundsBox) => {
    setBoundsEmptyDataNotice(false)
    setBoundsFilter(bounds)
  }

  const pinnedCount = useMemo(
    () => displayedItems.filter((item) => parseListingCoordinates(item) !== null).length,
    [displayedItems],
  )

  const gridTarget = searchParams.toString() ? `/rooms?${searchParams.toString()}` : '/rooms'
  const effectiveState =
    state === 'ready' && displayedItems.length === 0 ? 'empty' : state

  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 pb-4 lg:px-6">
      <MapFilterToolbar
        availableAreas={availableAreas}
        availableAmenities={availableAmenities}
        filters={filters}
        sizeFilter={sizeFilter}
        hasActiveFilter={hasActiveFilter}
        mobileView={mobileView}
        gridViewTarget={gridTarget}
        onChangeMobileView={setMobileView}
        onChangeApiFilters={handleApiFiltersChange}
        onChangeSizeFilter={setSizeFilter}
        onResetAll={handleResetAll}
      />

      <div className="mt-3 grid gap-4 lg:grid-cols-[38fr_62fr] lg:items-stretch">
        {/* Left column (38%): Independent scrollable list */}
        <div
          ref={listContainerRef}
          className={`space-y-2.5 lg:h-[calc(100vh-156px)] lg:min-h-[520px] lg:overflow-y-auto lg:pr-1 ${
            mobileView === 'list' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-1">
            <div>
              <h1 className="text-[16px] font-extrabold tracking-[-0.01em] text-[#0F172A]">
                Phòng trong khu vực
              </h1>
              {effectiveState === 'loading' ||
              effectiveState === 'ready' ||
              effectiveState === 'empty' ? (
                <p className="text-[12.5px] font-medium text-[#64748B]">
                  {effectiveState === 'loading'
                    ? 'Đang tải danh sách phòng...'
                    : `${displayedItems.length} phòng · ${pinnedCount} có vị trí trên bản đồ`}
                </p>
              ) : null}
            </div>

            {boundsFilter ? (
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#2457D6]">
                Đang lọc theo khung bản đồ
              </span>
            ) : null}
          </div>

          {boundsEmptyDataNotice ? (
            <div className="rounded-[12px] bg-[#EFF6FF] px-3.5 py-2.5 text-[12.5px] text-[#1E3A8A]">
              Chưa có dữ liệu phòng đã tải để lọc theo vùng bản đồ đang xem.
            </div>
          ) : null}

          {effectiveState === 'loading' ? (
            <div className="space-y-2.5" aria-label="Đang tải phòng">
              {[0, 1, 2, 3, 4].map((skeleton) => (
                <div key={skeleton} className="flex gap-3 rounded-[14px] bg-white p-3">
                  <div className="h-[88px] w-[104px] shrink-0 animate-pulse rounded-[10px] bg-[#E2E8F0]" />
                  <div className="flex-1 space-y-2.5 py-1">
                    <div className="h-3.5 w-1/2 animate-pulse rounded bg-[#E2E8F0]" />
                    <div className="h-4 w-4/5 animate-pulse rounded bg-[#E2E8F0]" />
                    <div className="h-4 w-1/3 animate-pulse rounded bg-[#EFF6FF]" />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {effectiveState === 'ready' ? (
            <div className="space-y-2.5">
              {displayedItems.map((listing) => (
                <MapListingCard
                  key={listing.id}
                  listing={listing}
                  selected={selectedId === listing.id}
                  onSelect={() => setSelectedId(listing.id)}
                />
              ))}
            </div>
          ) : null}

          {effectiveState === 'empty' ? (
            <div className="rounded-[16px] bg-white px-5 py-10 text-center">
              <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
                <Inbox className="h-5 w-5" />
              </span>
              <h2 className="mt-3 text-[15px] font-bold text-[#0F172A]">Chưa có phòng phù hợp</h2>
              <p className="mt-1 text-[13px] text-[#64748B]">
                {hasActiveFilter
                  ? 'Hãy thử bỏ bớt bộ lọc hoặc thu phóng sang khu vực rộng hơn.'
                  : 'Hiện chưa có phòng nào hiển thị trên bản đồ.'}
              </p>
              {hasActiveFilter ? (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="mt-4 inline-flex h-9 items-center rounded-[10px] bg-[#EFF6FF] px-4 text-[13px] font-semibold text-[#2457D6]"
                >
                  Đặt lại bộ lọc
                </button>
              ) : null}
            </div>
          ) : null}

          {effectiveState === 'unavailable' || effectiveState === 'error' ? (
            <div role="alert" className="rounded-[16px] bg-white px-5 py-8 text-center">
              <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
                {effectiveState === 'unavailable' ? (
                  <ServerOff className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
              </span>
              <h2 className="mt-3 text-[15px] font-bold text-[#0F172A]">
                {effectiveState === 'unavailable'
                  ? 'Hệ thống phòng trọ tạm thời gián đoạn'
                  : 'Chưa thể tải danh sách phòng'}
              </h2>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Vui lòng thử lại sau ít phút. Bản đồ vẫn sẵn sàng để bạn quan sát khu vực.
              </p>
              <button
                type="button"
                onClick={reload}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#2457D6] px-4 text-[13px] font-semibold text-white hover:bg-[#1D46B3]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Thử lại</span>
              </button>
            </div>
          ) : null}
        </div>

        {/* Right column (62%): Map-first experience */}
        <div className={mobileView === 'map' ? 'block' : 'hidden lg:block'}>
          <RoomMap
            listings={displayedItems}
            selectedId={selectedId}
            onSelectListing={(id) => setSelectedId(id)}
            onResetSelection={() => setSelectedId(null)}
            onSearchBounds={handleSearchBounds}
            hasBoundsFilter={Boolean(boundsFilter)}
            onClearBounds={() => setBoundsFilter(null)}
            showSearchAreaButton
            showEmptyCoordinatesNotice={effectiveState === 'ready' || effectiveState === 'empty'}
            heightClass="h-[calc(100vh-195px)] min-h-[440px] lg:h-[calc(100vh-156px)] lg:min-h-[520px]"
          />
        </div>
      </div>
    </section>
  )
}
