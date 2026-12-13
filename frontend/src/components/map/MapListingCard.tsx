import { useState } from 'react'
import { ArrowUpRight, BedDouble, Heart, MapPin, Maximize2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Listing } from '../../types/api'
import { formatRentVnd, formatSizeM2, resolveRenderableImageUrl } from '../../utils/format'
import { parseListingCoordinates } from '../../utils/listingFilters'

interface MapListingCardProps {
  listing: Listing
  selected: boolean
  onSelect: () => void
}

export function MapListingCard({ listing, selected, onSelect }: MapListingCardProps) {
  const [favoriteHint, setFavoriteHint] = useState(false)
  const imageUrl = resolveRenderableImageUrl(listing.images[0])
  const hasCoords = parseListingCoordinates(listing) !== null
  const areaName = listing.area?.name || listing.address

  return (
    <article
      data-listing-id={listing.id}
      onClick={onSelect}
      className={`group cursor-pointer rounded-[14px] p-3 transition-all duration-150 ${
        selected
          ? 'bg-[#EFF6FF]/75 ring-2 ring-[#2457D6]'
          : 'bg-white hover:shadow-[0_6px_18px_rgba(15,23,42,0.06)]'
      }`}
    >
      <div className="flex gap-3.5">
        <div className="relative h-[92px] w-[108px] shrink-0 overflow-hidden rounded-[10px] bg-[#EFF6FF]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={listing.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#2457D6]">
              <BedDouble className="h-6 w-6" />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 text-[11.5px] font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3 shrink-0 text-[#2457D6]" />
                  <span className="truncate">{areaName}</span>
                </span>
                <span aria-hidden="true">•</span>
                <span className="inline-flex shrink-0 items-center gap-1">
                  <Maximize2 className="h-3 w-3" />
                  <span>{formatSizeM2(listing.sizeM2)}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  setFavoriteHint((prev) => !prev)
                }}
                title="Lưu phòng"
                aria-label="Lưu phòng yêu thích"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
              >
                <Heart className="h-3.5 w-3.5" />
              </button>
            </div>

            <h2 className="mt-1 line-clamp-1 text-[14.5px] font-bold text-[#0F172A]">
              {listing.title}
            </h2>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <div>
              <span className="text-[15.5px] font-extrabold text-[#2457D6]">
                {formatRentVnd(listing.monthlyRentVnd)}
              </span>
              <span className="text-[11.5px] text-[#64748B]"> / tháng</span>
            </div>

            <div className="flex items-center gap-2">
              {!hasCoords ? (
                <span className="text-[11px] font-medium text-[#64748B]">Chưa có tọa độ</span>
              ) : null}
              <Link
                to={`/listings/${listing.id}`}
                onClick={(event) => event.stopPropagation()}
                aria-label={`Xem chi tiết ${listing.title}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6] transition-colors hover:bg-[#2457D6] hover:text-white"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {favoriteHint ? (
        <p className="mt-2 rounded-[8px] bg-[#EFF6FF] px-2.5 py-1.5 text-[11.5px] text-[#1E40AF]">
          Tính năng lưu phòng đang được hoàn thiện và sẽ sớm ra mắt.
        </p>
      ) : null}
    </article>
  )
}
