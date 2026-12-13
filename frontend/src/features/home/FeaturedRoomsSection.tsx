import { AlertCircle, Inbox, RefreshCw } from 'lucide-react'
import { SectionHeader } from '../../components/common/SectionHeader'
import { RoomCard } from '../../components/listings/RoomCard'
import type { ListingsLoadState } from '../../hooks/usePublicListings'
import type { Listing } from '../../types/api'

interface FeaturedRoomsSectionProps {
  items: Listing[]
  state: ListingsLoadState
  hasActiveFilter: boolean
  onReload: () => void
  onResetFilters: () => void
}

export function FeaturedRoomsSection({
  items,
  state,
  hasActiveFilter,
  onReload,
  onResetFilters,
}: FeaturedRoomsSectionProps) {
  return (
    <section id="rooms" className="roomie-container py-10 sm:py-14">
      <div data-aos="fade-up">
        <SectionHeader
          eyebrow="Phòng nổi bật"
          title={
            <>
              Không gian dành cho bạn<span className="text-[#2457D6]">.</span>
            </>
          }
          description="Khám phá những phòng trọ phù hợp với bạn."
        />
      </div>

      <div className="mt-7">
        {state === 'loading' ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Đang tải phòng trọ">
            {[0, 1, 2].map((skeleton) => (
              <div key={skeleton} className="overflow-hidden rounded-[16px] bg-white p-4">
                <div className="aspect-[16/10] animate-pulse rounded-[12px] bg-[#E2E8F0]" />
                <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-[#E2E8F0]" />
                <div className="mt-3 h-5 w-4/5 animate-pulse rounded bg-[#E2E8F0]" />
                <div className="mt-5 h-5 w-1/3 animate-pulse rounded bg-[#EFF6FF]" />
              </div>
            ))}
          </div>
        ) : null}

        {state === 'ready' ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((listing) => (
              <RoomCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : null}

        {state === 'empty' ? (
          <div
            role="status"
            className="flex flex-col items-start justify-between gap-4 rounded-[16px] bg-white px-6 py-6 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
                <Inbox className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-[15.5px] font-bold text-[#0F172A]">Chưa có phòng phù hợp</h3>
                <p className="mt-0.5 text-[13.5px] text-[#64748B]">
                  {hasActiveFilter
                    ? 'Hãy thử điều chỉnh khoảng giá hoặc khu vực để xem thêm lựa chọn.'
                    : 'Hiện chưa có phòng nào được đăng tải trên hệ thống.'}
                </p>
              </div>
            </div>

            {hasActiveFilter ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex h-10 shrink-0 items-center rounded-[10px] bg-[#EFF6FF] px-4 text-[13.5px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
              >
                Đặt lại bộ lọc
              </button>
            ) : (
              <button
                type="button"
                onClick={onReload}
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-[#EFF6FF] px-4 text-[13.5px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Thử lại</span>
              </button>
            )}
          </div>
        ) : null}

        {state === 'unavailable' || state === 'error' ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-4 rounded-[16px] bg-white px-6 py-6 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
                <AlertCircle className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-[15.5px] font-bold text-[#0F172A]">
                  Chưa thể tải danh sách phòng
                </h3>
                <p className="mt-0.5 text-[13.5px] text-[#64748B]">
                  Vui lòng thử lại sau ít phút hoặc làm mới trang.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onReload}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-[#2457D6] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Thử lại</span>
            </button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
