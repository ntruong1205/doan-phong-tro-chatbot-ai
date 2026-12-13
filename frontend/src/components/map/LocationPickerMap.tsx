import { useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { AlertCircle, Compass, MapPin, Minus, Plus, Trash2 } from 'lucide-react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'

interface LocationPickerMapProps {
  latitude: number | null
  longitude: number | null
  onChange: (coords: { latitude: number | null; longitude: number | null }) => void
}

const HCM_DEFAULT_CENTER: [number, number] = [10.7769, 106.7009]
const HCM_DEFAULT_ZOOM = 12

const PICKER_PIN_ICON = L.divIcon({
  className: 'roomie-picker-pin',
  html: `<div style="
    width:26px;
    height:26px;
    border-radius:9999px;
    background:#2457D6;
    border:3px solid #ffffff;
    box-shadow:0 6px 16px rgba(15,23,42,0.3);
  "></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
})

function roundCoord(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000
}

function PickerEventsLayer({
  onPick,
  onMapReady,
}: {
  onPick: (lat: number, lng: number) => void
  onMapReady: (map: L.Map) => void
}) {
  const map = useMap()
  onMapReady(map)

  useMapEvents({
    click(event) {
      onPick(roundCoord(event.latlng.lat), roundCoord(event.latlng.lng))
    },
  })

  return null
}

export function LocationPickerMap({ latitude, longitude, onChange }: LocationPickerMapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const [tileError, setTileError] = useState(false)

  const hasCoords = latitude !== null && longitude !== null
  const position = useMemo<[number, number] | null>(
    () => (hasCoords ? [latitude, longitude] : null),
    [hasCoords, latitude, longitude],
  )

  const initialCenter = position ?? HCM_DEFAULT_CENTER
  const initialZoom = position ? 15 : HCM_DEFAULT_ZOOM

  const handlePick = (lat: number, lng: number) => {
    onChange({ latitude: lat, longitude: lng })
  }

  return (
    <div className="space-y-3">
      <div className="relative h-[320px] w-full overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-[#E2E8F0]">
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

          <PickerEventsLayer
            onPick={handlePick}
            onMapReady={(map) => {
              mapRef.current = map
            }}
          />

          {position ? (
            <Marker
              position={position}
              draggable
              icon={PICKER_PIN_ICON}
              eventHandlers={{
                dragend(event) {
                  const marker = event.target as L.Marker
                  const next = marker.getLatLng()
                  handlePick(roundCoord(next.lat), roundCoord(next.lng))
                },
              }}
            />
          ) : null}
        </MapContainer>

        {/* Map Controls */}
        <div className="absolute right-3 top-3 z-[400] flex flex-col gap-2">
          <div className="flex flex-col overflow-hidden rounded-[10px] bg-white/95 shadow-[0_4px_14px_rgba(15,23,42,0.14)]">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              title="Phóng to"
              aria-label="Phóng to bản đồ"
              className="inline-flex h-9 w-9 items-center justify-center border-b border-[#F1F5F9] text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#2457D6]"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              title="Thu nhỏ"
              aria-label="Thu nhỏ bản đồ"
              className="inline-flex h-9 w-9 items-center justify-center text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#2457D6]"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => mapRef.current?.setView(HCM_DEFAULT_CENTER, HCM_DEFAULT_ZOOM, { animate: true })}
            title="Về vị trí mặc định (TP.HCM)"
            aria-label="Đưa bản đồ về TP.HCM"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/95 text-[#0F172A] shadow-[0_4px_14px_rgba(15,23,42,0.14)] hover:bg-[#EFF6FF] hover:text-[#2457D6]"
          >
            <Compass className="h-4 w-4" />
          </button>
        </div>

        {tileError ? (
          <div className="pointer-events-none absolute left-3 top-3 z-[400] flex items-center gap-2 rounded-[10px] bg-[#FEF3C7] px-3 py-2 text-[12px] text-[#92400E]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Không thể tải lớp nền bản đồ.</span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-[#F8FAFC] px-4 py-3">
        <div className="flex items-center gap-2.5 text-[13px] text-[#475569]">
          <MapPin className="h-4 w-4 shrink-0 text-[#2457D6]" />
          {hasCoords ? (
            <span>
              Tọa độ đã chọn:{' '}
              <strong className="font-mono text-[#0F172A]">
                {latitude.toFixed(6)}, {longitude.toFixed(6)}
              </strong>{' '}
              (nhấn bản đồ hoặc kéo thả ghim để điều chỉnh)
            </span>
          ) : (
            <span>Nhấn vào bản đồ để đặt ghim vị trí (tùy chọn khi tạo nháp, cần có để được duyệt).</span>
          )}
        </div>

        {hasCoords ? (
          <button
            type="button"
            onClick={() => onChange({ latitude: null, longitude: null })}
            className="inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[12.5px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]/60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Xóa ghim</span>
          </button>
        ) : null}
      </div>
    </div>
  )
}
