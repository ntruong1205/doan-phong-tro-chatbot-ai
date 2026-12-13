import { useMemo, useState } from 'react'
import { LayoutGrid, List, Search, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SearchRoomCard } from '../../components/listings/SearchRoomCard'
import { PortalPageHeader, PortalStatusBlock } from '../../components/student/PortalPrimitives'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'
import type { Listing } from '../../types/api'
import type { SortOrder } from '../../utils/listingFilters'

export function StudentSavedRoomsPage() {
  const [loadState] = useState<PortalBlockState | 'ready'>('unavailable')
  const [savedItems, setSavedItems] = useState<Listing[]>([])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortOrder, setSortOrder] = useState<SortOrder>('default')
  const [pendingUnsave, setPendingUnsave] = useState<Listing | null>(null)

  const sortedItems = useMemo(() => {
    if (sortOrder === 'price_asc') {
      return [...savedItems].sort((a, b) => Number(a.monthlyRentVnd) - Number(b.monthlyRentVnd))
    }
    if (sortOrder === 'price_desc') {
      return [...savedItems].sort((a, b) => Number(b.monthlyRentVnd) - Number(a.monthlyRentVnd))
    }
    return savedItems
  }, [savedItems, sortOrder])

  const effectiveState: PortalBlockState | 'ready' =
    loadState === 'ready' && sortedItems.length === 0 ? 'empty' : loadState

  const handleConfirmUnsave = () => {
    if (!pendingUnsave) return
    setSavedItems((prev) => prev.filter((item) => item.id !== pendingUnsave.id))
    setPendingUnsave(null)
  }

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Phòng đã lưu"
        description={
          effectiveState === 'ready'
            ? `Bạn đang lưu ${sortedItems.length} phòng trọ để tiện so sánh và theo dõi.`
            : 'Lưu giữ những căn phòng ưng ý để dễ dàng đối chiếu giá thuê và vị trí.'
        }
        actions={
          <>
            <select
              aria-label="Sắp xếp phòng đã lưu"
              disabled={effectiveState !== 'ready'}
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value as SortOrder)}
              className="h-10 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13.5px] font-semibold text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="default">Sắp xếp: Mặc định</option>
              <option value="price_asc">Giá: Thấp đến cao</option>
              <option value="price_desc">Giá: Cao đến thấp</option>
            </select>

            <div
              className="inline-flex h-10 items-center rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-1"
              role="group"
              aria-label="Chế độ xem"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Hiển thị dạng lưới"
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-[7px] transition-colors ${
                  viewMode === 'grid' ? 'bg-white text-[#2457D6] shadow-xs' : 'text-[#64748B]'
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
                  viewMode === 'list' ? 'bg-white text-[#2457D6] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </>
        }
      />

      {effectiveState === 'loading' ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Đang tải phòng đã lưu">
          {[0, 1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="rounded-[18px] border border-[#E2E8F0]/75 bg-white p-4"
            >
              <div className="aspect-[16/10] animate-pulse rounded-[12px] bg-[#E2E8F0]" />
              <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="mt-3 h-5 w-4/5 animate-pulse rounded bg-[#E2E8F0]" />
            </div>
          ))}
        </div>
      ) : null}

      {effectiveState === 'ready' ? (
        <div
          className={
            viewMode === 'grid'
              ? 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3'
              : 'space-y-4'
          }
        >
          {sortedItems.map((listing) => (
            <div key={listing.id} className="space-y-2">
              <SearchRoomCard listing={listing} viewMode={viewMode} />
              <button
                type="button"
                onClick={() => setPendingUnsave(listing)}
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-white text-[13px] font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]/50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Bỏ lưu phòng này</span>
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {effectiveState === 'empty' ? (
        <PortalStatusBlock
          state="empty"
          title="Bạn chưa lưu phòng nào"
          description="Nhấn biểu tượng trái tim trên những căn phòng ưng ý để lưu lại và so sánh dễ dàng."
          action={
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              <Search className="h-4 w-4" />
              <span>Khám phá phòng</span>
            </Link>
          }
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Tính năng lưu phòng đang được hoàn thiện"
          description="Danh sách phòng yêu thích sẽ hiển thị tại đây ngay khi chức năng lưu phòng theo tài khoản sẵn sàng."
          action={
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              <Search className="h-4 w-4" />
              <span>Khám phá phòng</span>
            </Link>
          }
        />
      ) : null}

      {effectiveState === 'error' ? (
        <PortalStatusBlock
          state="error"
          title="Chưa thể tải danh sách phòng đã lưu"
          description="Vui lòng thử lại sau ít phút."
          action={
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center rounded-[10px] bg-[#EFF6FF] px-4 text-[13.5px] font-semibold text-[#2457D6] hover:bg-[#DBEAFE]"
            >
              Khám phá phòng
            </Link>
          }
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingUnsave)}
        title="Bỏ lưu phòng trọ?"
        description={`Bạn có chắc muốn xóa "${pendingUnsave?.title ?? ''}" khỏi danh sách phòng đã lưu?`}
        confirmLabel="Bỏ lưu"
        tone="danger"
        onConfirm={handleConfirmUnsave}
        onCancel={() => setPendingUnsave(null)}
      />
    </div>
  )
}
