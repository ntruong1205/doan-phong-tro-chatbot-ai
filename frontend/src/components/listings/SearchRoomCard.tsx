import { useState } from 'react'
import { ArrowUpRight, BedDouble, Heart, MapPin, Maximize2, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Listing } from '../../types/api'
import { formatRentVnd, formatSizeM2, resolveRenderableImageUrl } from '../../utils/format'

interface SearchRoomCardProps {
  listing: Listing
  viewMode: 'grid' | 'list'
}

export function SearchRoomCard({ listing, viewMode }: SearchRoomCardProps) {
  const [favoriteHint, setFavoriteHint] = useState(false)
  const imageUrl = resolveRenderableImageUrl(listing.images[0])
  const areaName = listing.area?.name || listing.address

  if (viewMode === 'list') {
    return (
      <article className="group flex flex-col overflow-hidden rounded-[16px] bg-white transition-all duration-200 hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)] sm:flex-row">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#EFF6FF] sm:aspect-auto sm:w-[270px]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={listing.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full min-h-[180px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] px-4 text-center">
              <BedDouble className="h-8 w-8 text-[#2457D6]" />
              <span className="text-[12px] font-medium text-[#1E3A8A]">Hình ảnh đang cập nhật</span>
            </div>
          )}

          <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-[#2457D6]" />
            <span>Đã kiểm duyệt</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#2457D6]" />
                  <span>{areaName}</span>
                </span>
                <span aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1">
                  <Maximize2 className="h-3.5 w-3.5 text-[#64748B]" />
                  <span>{formatSizeM2(listing.sizeM2)}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setFavoriteHint((prev) => !prev)}
                title="Lưu phòng yêu thích"
                aria-label="Lưu phòng yêu thích"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F8FAFC] text-[#475569] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
              >
                <Heart className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-2 line-clamp-2 text-[18px] font-bold leading-snug tracking-[-0.01em] text-[#0F172A]">
              <Link to={`/listings/${listing.id}`} className="hover:text-[#2457D6]">
                {listing.title}
              </Link>
            </h3>

            <p className="mt-1 line-clamp-1 text-[13px] text-[#64748B]">{listing.address}</p>

            <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-[#475569]">
              {listing.description}
            </p>

            {listing.amenities && listing.amenities.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {listing.amenities.slice(0, 4).map((amenity) => (
                  <span
                    key={amenity.id}
                    className="rounded-md bg-[#F8FAFC] px-2.5 py-0.5 text-[11.5px] font-medium text-[#475569]"
                  >
                    {amenity.name}
                  </span>
                ))}
              </div>
            ) : null}

            {favoriteHint ? (
              <p className="mt-3 rounded-[8px] bg-[#EFF6FF] px-3 py-1.5 text-[12px] text-[#1E40AF]">
                Tính năng lưu phòng đang được hoàn thiện và sẽ sớm ra mắt.
              </p>
            ) : null}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3.5">
            <div>
              <span className="text-[20px] font-extrabold tracking-[-0.02em] text-[#2457D6]">
                {formatRentVnd(listing.monthlyRentVnd)}
              </span>
              <span className="text-[12.5px] font-medium text-[#64748B]"> / tháng</span>
            </div>

            <Link
              to={`/listings/${listing.id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#EFF6FF] px-3.5 text-[13px] font-semibold text-[#2457D6] transition-colors hover:bg-[#2457D6] hover:text-white"
            >
              <span>Xem chi tiết</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-[16px] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.07)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFF6FF]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] px-4 text-center">
            <BedDouble className="h-8 w-8 text-[#2457D6]" />
            <span className="text-[12px] font-medium text-[#1E3A8A]">Hình ảnh đang cập nhật</span>
          </div>
        )}

        <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#0F172A] backdrop-blur-sm">
          <ShieldCheck className="h-3.5 w-3.5 text-[#2457D6]" />
          <span>Đã kiểm duyệt</span>
        </div>

        <button
          type="button"
          onClick={() => setFavoriteHint((prev) => !prev)}
          title="Lưu phòng yêu thích"
          aria-label="Lưu phòng yêu thích"
          className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#334155] transition-colors hover:text-[#2457D6]"
        >
          <Heart className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] font-medium text-[#64748B]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-[#2457D6]" />
            <span>{areaName}</span>
          </span>
          <span aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1">
            <Maximize2 className="h-3.5 w-3.5 text-[#64748B]" />
            <span>{formatSizeM2(listing.sizeM2)}</span>
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-[17px] font-bold leading-snug tracking-[-0.01em] text-[#0F172A]">
          <Link to={`/listings/${listing.id}`} className="hover:text-[#2457D6]">
            {listing.title}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-1 text-[13px] text-[#64748B]">{listing.address}</p>

        {listing.amenities && listing.amenities.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {listing.amenities.slice(0, 3).map((amenity) => (
              <span
                key={amenity.id}
                className="rounded-md bg-[#F8FAFC] px-2.5 py-0.5 text-[11.5px] font-medium text-[#475569]"
              >
                {amenity.name}
              </span>
            ))}
          </div>
        ) : null}

        {favoriteHint ? (
          <p className="mt-3 rounded-[8px] bg-[#EFF6FF] px-3 py-2 text-[12px] text-[#1E40AF]">
            Tính năng lưu phòng đang được hoàn thiện và sẽ sớm ra mắt.
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between pt-5">
          <div>
            <span className="text-[19px] font-extrabold tracking-[-0.02em] text-[#2457D6]">
              {formatRentVnd(listing.monthlyRentVnd)}
            </span>
            <span className="text-[12.5px] font-medium text-[#64748B]"> / tháng</span>
          </div>

          <Link
            to={`/listings/${listing.id}`}
            aria-label={`Xem chi tiết ${listing.title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6] transition-colors hover:bg-[#2457D6] hover:text-white"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  )
}
