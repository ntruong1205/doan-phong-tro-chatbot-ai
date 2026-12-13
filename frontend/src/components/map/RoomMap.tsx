import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import {
  AlertCircle,
  Compass,
  LocateFixed,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { Link } from 'react-router-dom'
import type { Listing } from '../../types/api'
import { formatRentVnd, formatSizeM2 } from '../../utils/format'
import { parseListingCoordinates } from '../../utils/listingFilters'
import type { MapBoundsBox } from '../../utils/listingFilters'

interface RoomMapProps {
  listings: Listing[]
  selectedId?: string | null
  onSelectListing?: (id: string) => void
  onResetSelection?: () => void
  onSearchBounds?: (bounds: MapBoundsBox) => void
  hasBoundsFilter?: boolean
  onClearBounds?: () => void
  heightClass?: string
  showDetailLink?: boolean
  showControls?: boolean
  showSearchAreaButton?: boolean
  showEmptyCoordinatesNotice?: boolean
}

interface MarkerItem {
  listing: Listing
  coords: [number, number]
}

interface ClusterGroup {
  key: string
  coords: [number, number]
  items: MarkerItem[]
}

const HCM_DEFAULT_CENTER: [number, number] = [10.7769, 106.7009]
const HCM_DEFAULT_ZOOM = 12

function createPricePinIcon(priceLabel: string, active: boolean) {
  const safeLabel = priceLabel.replace(/[<>&"']/g, '')
  return L.divIcon({
    className: 'roomie-custom-pin',
    html: `<div style="
      display:inline-flex;
      align-items:center;
      justify-content:center;
      padding:5px 10px;
      border-radius:9999px;
      font-family:'Be Vietnam Pro',system-ui,sans-serif;
      font-size:12px;
      font-weight:700;
      white-space:nowrap;
      box-shadow:0 4px 14px rgba(15,23,42,0.22);
      border:2px solid #ffffff;
      background:${active ? '#0F172A' : '#2457D6'};
      color:#ffffff;
      transform:${active ? 'scale(1.1)' : 'scale(1)'};
      transition:transform 150ms ease, background-color 150ms ease;
    ">${safeLabel}</div>`,
    iconSize: [78, 30],
    iconAnchor: [39, 15],
  })
}

function createClusterIcon(count: number) {
  return L.divIcon({
    className: 'roomie-cluster-pin',
    html: `<div style="
      display:inline-flex;
      align-items:center;
      justify-content:center;
      width:38px;
      height:38px;
      border-radius:9999px;
      font-family:'Be Vietnam Pro',system-ui,sans-serif;
      font-size:13px;
      font-weight:800;
      background:#0F172A;
      color:#ffffff;
      border:3px solid #EFF6FF;
      box-shadow:0 6px 18px rgba(15,23,42,0.28);
    ">${count}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  })
}

const USER_LOCATION_ICON = L.divIcon({
  className: 'roomie-user-location',
  html: `<div style="
    width:16px;
    height:16px;
    border-radius:9999px;
    background:#2457D6;
    border:3px solid #ffffff;
    box-shadow:0 0 0 6px rgba(36,87,214,0.22);
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

function formatCompactPrice(monthlyRentVnd: string): string {
  const numeric = Number(monthlyRentVnd)
  if (!Number.isFinite(numeric) || numeric <= 0) return 'Phòng'
  if (numeric >= 1_000_000) {
    const millions = numeric / 1_000_000
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)} tr`
  }
  return `${Math.round(numeric / 1_000)}k`
}

function MapInnerLayer({
  markers,
  selectedId,
  userPosition,
  onSelectListing,
  onMapReady,
  onViewportMoved,
  onClusterClick,
}: {
  markers: MarkerItem[]
  selectedId?: string | null
  userPosition: [number, number] | null
  onSelectListing?: (id: string) => void
  onMapReady: (map: L.Map) => void
  onViewportMoved: () => void
  onClusterClick: (coords: [number, number], zoom: number) => void
}) {
  const map = useMap()
  const [zoom, setZoom] = useState(() => map.getZoom())
  const lastDatasetKeyRef = useRef<string>('')
  const lastSelectedRef = useRef<string | null | undefined>(null)

  useEffect(() => {
    onMapReady(map)
  }, [map, onMapReady])

  useMapEvents({
    zoomend: () => {
      setZoom(map.getZoom())
      onViewportMoved()
    },
    moveend: () => {
      onViewportMoved()
    },
  })

  const datasetKey = useMemo(
    () => markers.map((m) => m.listing.id).join(','),
    [markers],
  )

  // Fit bounds only when the marker dataset itself changes, never on user pan/zoom
  useEffect(() => {
    if (datasetKey === lastDatasetKeyRef.current) return
    lastDatasetKeyRef.current = datasetKey

    if (markers.length === 0) return
    if (markers.length === 1) {
      map.setView(markers[0].coords, 15, { animate: false })
      return
    }
    const bounds = L.latLngBounds(markers.map((item) => item.coords))
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 })
  }, [datasetKey, map, markers])

  // Gentle pan when user selects a listing card
  useEffect(() => {
    if (!selectedId || selectedId === lastSelectedRef.current) {
      lastSelectedRef.current = selectedId
      return
    }
    lastSelectedRef.current = selectedId
    const found = markers.find((item) => item.listing.id === selectedId)
    if (found) {
      map.panTo(found.coords, { animate: true })
    }
  }, [map, markers, selectedId])

  // Lightweight pixel-distance clustering when zoomed out (< 14)
  const clusters = useMemo<ClusterGroup[]>(() => {
    if (markers.length <= 1 || zoom >= 14) {
      return markers.map((item) => ({
        key: item.listing.id,
        coords: item.coords,
        items: [item],
      }))
    }

    const thresholdPx = 54
    const groups: Array<{ anchorPx: L.Point; items: MarkerItem[] }> = []

    for (const item of markers) {
      const point = map.latLngToLayerPoint(item.coords)
      const match = groups.find(
        (group) =>
          Math.hypot(group.anchorPx.x - point.x, group.anchorPx.y - point.y) < thresholdPx,
      )
      if (match) {
        match.items.push(item)
      } else {
        groups.push({ anchorPx: point, items: [item] })
      }
    }

    return groups.map((group) => {
      const avgLat =
        group.items.reduce((sum, item) => sum + item.coords[0], 0) / group.items.length
      const avgLng =
        group.items.reduce((sum, item) => sum + item.coords[1], 0) / group.items.length
      return {
        key: group.items.map((i) => i.listing.id).join('-'),
        coords: [avgLat, avgLng],
        items: group.items,
      }
    })
  }, [map, markers, zoom])

  return (
    <>
      {clusters.map((cluster) => {
        if (cluster.items.length > 1) {
          return (
            <Marker
              key={`cluster-${cluster.key}`}
              position={cluster.coords}
              icon={createClusterIcon(cluster.items.length)}
              eventHandlers={{
                click: () => onClusterClick(cluster.coords, Math.min(zoom + 2, 16)),
              }}
            />
          )
        }

        const { listing, coords } = cluster.items[0]
        const isSelected = listing.id === selectedId
        return (
          <Marker
            key={listing.id}
            position={coords}
            icon={createPricePinIcon(formatCompactPrice(listing.monthlyRentVnd), isSelected)}
            eventHandlers={{
              click: () => onSelectListing?.(listing.id),
            }}
          >
            <Popup>
              <div className="min-w-[210px] max-w-[250px]">
                <p className="text-[11px] font-semibold text-[#64748B]">
                  {listing.area?.name || listing.address}
                </p>
                <p className="mt-1 line-clamp-2 text-[14px] font-bold text-[#0F172A]">
                  {listing.title}
                </p>
                <p className="mt-1.5 text-[14.5px] font-extrabold text-[#2457D6]">
                  {formatRentVnd(listing.monthlyRentVnd)}{' '}
                  <span className="text-[11.5px] font-medium text-[#64748B]">
                    · {formatSizeM2(listing.sizeM2)}
                  </span>
                </p>
                <Link
                  to={`/listings/${listing.id}`}
                  className="mt-2.5 inline-flex text-[12.5px] font-semibold text-[#2457D6] hover:underline"
                >
                  Xem chi tiết phòng →
                </Link>
              </div>
            </Popup>
          </Marker>
        )
      })}

      {userPosition ? (
        <Marker position={userPosition} icon={USER_LOCATION_ICON}>
          <Popup>Vị trí hiện tại của bạn</Popup>
        </Marker>
      ) : null}
    </>
  )
}

export function RoomMap({
  listings,
  selectedId,
  onSelectListing,
  onResetSelection,
  onSearchBounds,
  hasBoundsFilter = false,
  onClearBounds,
  heightClass = 'h-[480px]',
  showControls = true,
  showSearchAreaButton = false,
  showEmptyCoordinatesNotice = true,
}: RoomMapProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const invalidateTimerRef = useRef<number | null>(null)

  const [tileError, setTileError] = useState(false)
  const [geoStatus, setGeoStatus] = useState<string | null>(null)
  const [locating, setLocating] = useState(false)
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hasMovedViewport, setHasMovedViewport] = useState(false)

  const markers = useMemo<MarkerItem[]>(() => {
    const result: MarkerItem[] = []
    for (const listing of listings) {
      const coords = parseListingCoordinates(listing)
      if (coords) {
        result.push({ listing, coords })
      }
    }
    return result
  }, [listings])

  const initialCenter = markers[0]?.coords ?? HCM_DEFAULT_CENTER
  const initialZoom = markers.length === 1 ? 15 : HCM_DEFAULT_ZOOM

  const scheduleMapInvalidate = (delayMs: number) => {
    if (invalidateTimerRef.current !== null) {
      window.clearTimeout(invalidateTimerRef.current)
    }
    invalidateTimerRef.current = window.setTimeout(() => {
      mapRef.current?.invalidateSize()
      invalidateTimerRef.current = null
    }, delayMs)
  }

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false)
      }
      scheduleMapInvalidate(120)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      if (invalidateTimerRef.current !== null) {
        window.clearTimeout(invalidateTimerRef.current)
      }
    }
  }, [])

  const handleZoomIn = () => mapRef.current?.zoomIn()
  const handleZoomOut = () => mapRef.current?.zoomOut()

  const handleResetDefault = () => {
    onResetSelection?.()
    setHasMovedViewport(false)
    if (markers.length > 1) {
      const bounds = L.latLngBounds(markers.map((item) => item.coords))
      mapRef.current?.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 })
      return
    }
    if (markers.length === 1) {
      mapRef.current?.setView(markers[0].coords, 15, { animate: true })
      return
    }
    mapRef.current?.setView(HCM_DEFAULT_CENTER, HCM_DEFAULT_ZOOM, { animate: true })
  }

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Trình duyệt hiện tại không hỗ trợ định vị.')
      return
    }

    setLocating(true)
    setGeoStatus(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false)
        const coords: [number, number] = [position.coords.latitude, position.coords.longitude]
        setUserPosition(coords)
        mapRef.current?.setView(coords, 15, { animate: true })
      },
      (error) => {
        setLocating(false)
        if (error.code === error.PERMISSION_DENIED) {
          setGeoStatus('Bạn đã từ chối quyền truy cập vị trí.')
        } else if (error.code === error.TIMEOUT) {
          setGeoStatus('Quá thời gian chờ lấy vị trí hiện tại.')
        } else {
          setGeoStatus('Không thể xác định vị trí hiện tại.')
        }
      },
      { enableHighAccuracy: false, timeout: 8000 },
    )
  }

  const handleToggleFullscreen = async () => {
    const el = wrapperRef.current
    if (!el) return

    if (!isFullscreen) {
      try {
        if (el.requestFullscreen) {
          await el.requestFullscreen()
        }
      } catch {
        // Fallback to CSS fixed fullscreen below
      }
      setIsFullscreen(true)
      scheduleMapInvalidate(150)
      return
    }

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      }
    } catch {
      // Ignore exit errors
    }
    setIsFullscreen(false)
    scheduleMapInvalidate(150)
  }

  const handleSearchThisArea = () => {
    const map = mapRef.current
    if (!map || !onSearchBounds) return
    const bounds = map.getBounds()
    onSearchBounds({
      south: bounds.getSouth(),
      west: bounds.getWest(),
      north: bounds.getNorth(),
      east: bounds.getEast(),
    })
    setHasMovedViewport(false)
  }

  return (
    <div
      ref={wrapperRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 overflow-hidden bg-[#E2E8F0]'
          : `relative w-full overflow-hidden rounded-[18px] bg-[#E2E8F0] ${heightClass}`
      }
    >
      <MapContainer
        center={initialCenter}
        zoom={initialZoom}
        zoomControl={false}
        scrollWheelZoom
        className="roomie-leaflet-container h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{
            tileerror: () => setTileError(true),
          }}
        />

        <MapInnerLayer
          markers={markers}
          selectedId={selectedId}
          userPosition={userPosition}
          onSelectListing={onSelectListing}
          onMapReady={(map) => {
            mapRef.current = map
          }}
          onViewportMoved={() => setHasMovedViewport(true)}
          onClusterClick={(coords, nextZoom) => {
            mapRef.current?.setView(coords, nextZoom, { animate: true })
          }}
        />
      </MapContainer>

      {/* Search This Area control */}
      {showSearchAreaButton ? (
        <div className="pointer-events-none absolute inset-x-4 top-3.5 z-[400] flex flex-wrap items-center justify-center gap-2">
          {hasMovedViewport || hasBoundsFilter ? (
            <button
              type="button"
              onClick={handleSearchThisArea}
              title="Lọc phòng trong khu vực bản đồ đang xem"
              className="pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full bg-[#2457D6] px-4 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(36,87,214,0.3)] transition-colors hover:bg-[#1D46B3]"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Tìm trong khu vực này</span>
            </button>
          ) : null}

          {hasBoundsFilter && onClearBounds ? (
            <button
              type="button"
              onClick={onClearBounds}
              title="Bỏ lọc theo khu vực bản đồ"
              className="pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-[12.5px] font-semibold text-[#0F172A] shadow-[0_4px_14px_rgba(15,23,42,0.14)] backdrop-blur-sm hover:bg-[#EFF6FF]"
            >
              <span>Bỏ lọc vùng bản đồ</span>
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Right-side Map Controls (+, -, Locate, Reset HCM, Fullscreen) */}
      {showControls ? (
        <div className="absolute right-3.5 top-3.5 z-[400] flex flex-col gap-2">
          <div className="flex flex-col overflow-hidden rounded-[12px] bg-white/95 shadow-[0_6px_18px_rgba(15,23,42,0.14)] backdrop-blur-sm">
            <button
              type="button"
              onClick={handleZoomIn}
              title="Phóng to"
              aria-label="Phóng to bản đồ"
              className="inline-flex h-10 w-10 items-center justify-center border-b border-[#F1F5F9] text-[#0F172A] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              title="Thu nhỏ"
              aria-label="Thu nhỏ bản đồ"
              className="inline-flex h-10 w-10 items-center justify-center text-[#0F172A] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            title="Vị trí hiện tại của bạn"
            aria-label="Định vị vị trí hiện tại"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/95 text-[#0F172A] shadow-[0_6px_18px_rgba(15,23,42,0.14)] backdrop-blur-sm transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6] disabled:opacity-60"
          >
            <LocateFixed className={`h-4 w-4 ${locating ? 'animate-pulse text-[#2457D6]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleResetDefault}
            title="Về vị trí mặc định (TP.HCM)"
            aria-label="Đưa bản đồ về vị trí mặc định TP.HCM"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/95 text-[#0F172A] shadow-[0_6px_18px_rgba(15,23,42,0.14)] backdrop-blur-sm transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
          >
            <Compass className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            aria-label={isFullscreen ? 'Thu nhỏ khỏi toàn màn hình' : 'Mở bản đồ toàn màn hình'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/95 text-[#0F172A] shadow-[0_6px_18px_rgba(15,23,42,0.14)] backdrop-blur-sm transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      ) : null}

      {/* Geolocation / Tile status banners */}
      {geoStatus ? (
        <div
          role="status"
          className="absolute bottom-14 left-4 right-16 z-[400] flex items-center justify-between gap-2 rounded-[12px] bg-white/95 px-3.5 py-2.5 text-[12.5px] text-[#0F172A] shadow-[0_6px_20px_rgba(15,23,42,0.14)] backdrop-blur-sm sm:right-auto sm:max-w-[360px]"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B45309]" />
            <span>{geoStatus}</span>
          </span>
          <button
            type="button"
            onClick={() => setGeoStatus(null)}
            aria-label="Đóng thông báo định vị"
            className="rounded p-0.5 text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      {showEmptyCoordinatesNotice && markers.length === 0 ? (
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-[400] flex items-center gap-2.5 rounded-[12px] bg-white/95 px-4 py-3 text-[13px] text-[#0F172A] shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-sm sm:right-auto sm:max-w-[420px]">
          <MapPin className="h-4 w-4 shrink-0 text-[#2457D6]" />
          <span>Chưa có phòng nào có tọa độ để hiển thị ghim trên bản đồ.</span>
        </div>
      ) : null}

      {tileError ? (
        <div className="pointer-events-none absolute left-4 top-16 z-[400] flex items-center gap-2 rounded-[10px] bg-[#FEF3C7] px-3.5 py-2 text-[12.5px] text-[#92400E] shadow-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>Không thể tải lớp nền bản đồ. Vui lòng kiểm tra kết nối mạng.</span>
        </div>
      ) : null}
    </div>
  )
}
