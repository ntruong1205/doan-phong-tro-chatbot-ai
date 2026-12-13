import { ArrowUpRight, BedDouble, Flag, Heart, MapPin, Maximize2, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Listing } from '../../types/api'
import { formatRentVnd, formatSizeM2, resolveRenderableImageUrl } from '../../utils/format'

interface ChatRoomRecommendationCardProps {
  listing: Listing
  onSaveRoom: (listing: Listing) => void
  onContactLandlord: (listing: Listing) => void
  onReportListing: (listing: Listing) => void
}

export function ChatRoomRecommendationCard({
  listing,
  onSaveRoom,
  onContactLandlord,
  onReportListing,
}: ChatRoomRecommendationCardProps) {
  const imageUrl = resolveRenderableImageUrl(listing.images[0])
  const areaName = listing.area?.name || listing.address

  return (
    <article className="overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
      <div className="flex gap-3 p-3">
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-[10px] bg-[#EFF6FF]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={listing.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFF6FF] text-[#2457D6]">
              <BedDouble className="h-5 w-5" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="line-clamp-2 text-[13.5px] font-bold leading-snug text-[#0F172A]">
            <Link to={`/listings/${listing.id}`} className="hover:text-[#2457D6]">
              {listing.title}
            </Link>
          </h4>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#2457D6]" />
              <span className="truncate max-w-[140px]">{areaName}</span>
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3 w-3" />
              <span>{formatSizeM2(listing.sizeM2)}</span>
            </span>
          </div>

          <p className="mt-1.5 text-[14px] font-extrabold text-[#2457D6]">
            {formatRentVnd(listing.monthlyRentVnd)}
            <span className="text-[11.5px] font-medium text-[#64748B]"> / tháng</span>
          </p>
        </div>
      </div>

      {listing.amenities && listing.amenities.length > 0 ? (
        <div className="flex flex-wrap gap-1 px-3 pb-2.5">
          {listing.amenities.slice(0, 3).map((amenity) => (
            <span
              key={amenity.id}
              className="rounded-md bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#475569]"
            >
              {amenity.name}
            </span>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] bg-[#F8FAFC]/70 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSaveRoom(listing)}
            title="Lưu phòng yêu thích"
            aria-label={`Lưu phòng ${listing.title}`}
            className="inline-flex h-7 items-center gap-1 rounded-[7px] border border-[#E2E8F0] bg-white px-2 text-[11.5px] font-semibold text-[#334155] transition-colors hover:border-[#BFDBFE] hover:text-[#2457D6]"
          >
            <Heart className="h-3 w-3" />
            <span>Lưu</span>
          </button>
          <button
            type="button"
            onClick={() => onContactLandlord(listing)}
            title="Liên hệ chủ trọ"
            aria-label={`Liên hệ chủ trọ phòng ${listing.title}`}
            className="inline-flex h-7 items-center gap-1 rounded-[7px] border border-[#E2E8F0] bg-white px-2 text-[11.5px] font-semibold text-[#334155] transition-colors hover:border-[#BFDBFE] hover:text-[#2457D6]"
          >
            <Phone className="h-3 w-3" />
            <span>Liên hệ</span>
          </button>
          <button
            type="button"
            onClick={() => onReportListing(listing)}
            title="Báo cáo vi phạm"
            aria-label={`Báo cáo vi phạm ${listing.title}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-[7px] border border-[#E2E8F0] bg-white text-[#64748B] transition-colors hover:border-[#FECACA] hover:text-[#B91C1C]"
          >
            <Flag className="h-3 w-3" />
          </button>
        </div>

        <Link
          to={`/listings/${listing.id}`}
          className="inline-flex h-7 items-center gap-1 rounded-[7px] bg-[#2457D6] px-2.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
        >
          <span>Xem chi tiết</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </article>
  )
}
