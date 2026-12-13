import { usePortalRows } from '../../hooks/usePortalRows'
import { apiRequest } from '../../services/apiClient'
import { useMemo, useState } from 'react'
import { BedDouble, CheckCircle2, Eye, EyeOff, Pencil, Plus, Search } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import {
  PortalContentCard,
  PortalPageHeader,
  PortalStatusBlock,
} from '../../components/student/PortalPrimitives'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'
import { useAuth } from '../../hooks/useAuth'
import { landlordService } from '../../services/landlordService'
import { ListingStatus } from '../../types/api'
import type { Listing } from '../../types/api'
import { formatRentVnd, formatSizeM2, resolveRenderableImageUrl } from '../../utils/format'
import { resolvePortalBasePath } from '../../utils/portalPaths'

type AvailabilityFilter = 'all' | 'available' | 'unavailable'
type VisibilityFilter = 'all' | 'visible' | 'hidden'
type StatusFilter = 'all' | ListingStatus

const MODERATION_BADGE: Record<ListingStatus, { label: string; className: string }> = {
  draft: { label: 'Bản nháp', className: 'bg-[#F1F5F9] text-[#475569]' },
  pending_review: { label: 'Chờ duyệt', className: 'bg-[#FEF3C7] text-[#B45309]' },
  approved: { label: 'Đã duyệt', className: 'bg-[#CCFBF1] text-[#0F766E]' },
  rejected: { label: 'Bị từ chối', className: 'bg-[#FEE2E2] text-[#B91C1C]' },
}

const PAGE_SIZE = 6

export function LandlordListingsPage() {
  const { accessToken } = useAuth()
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'landlord')

  const { loadState, rows: listings, setRows: setListings } = usePortalRows<Listing>('/listings/mine')
  const [actionError, setActionError] = useState('')
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [visibilityFilter, setVisibilityFilter] = useState<VisibilityFilter>('all')
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('all')
  const [sortOrder, setSortOrder] = useState<'default' | 'price_asc' | 'price_desc'>('default')
  const [page, setPage] = useState(1)
  const [pendingAction, setPendingAction] = useState<{
    type: 'hide' | 'availability'
    listing: Listing
  } | null>(null)

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase()
    const base = listings.filter((item) => {
      if (query && !item.title.toLowerCase().includes(query)) return false
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (visibilityFilter === 'visible' && item.hidden) return false
      if (visibilityFilter === 'hidden' && !item.hidden) return false
      if (availabilityFilter === 'available' && !item.available) return false
      if (availabilityFilter === 'unavailable' && item.available) return false
      return true
    })

    if (sortOrder === 'price_asc') {
      return [...base].sort((a, b) => Number(a.monthlyRentVnd) - Number(b.monthlyRentVnd))
    }
    if (sortOrder === 'price_desc') {
      return [...base].sort((a, b) => Number(b.monthlyRentVnd) - Number(a.monthlyRentVnd))
    }
    return base
  }, [listings, keyword, statusFilter, visibilityFilter, availabilityFilter, sortOrder])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const effectiveState: PortalBlockState | 'ready' =
    loadState === 'ready' && filtered.length === 0 ? 'empty' : loadState

  const handleConfirmAction = async () => {
    if (!pendingAction || !accessToken) {
      setPendingAction(null)
      return
    }
    setActionError('')
    const { type, listing } = pendingAction
    setPendingAction(null)
    try {
      if (type === 'hide') {
        if (listing.hidden) await apiRequest('/listings/' + listing.id + '/reopen', { method: 'POST', token: accessToken })
        else await landlordService.hideOwnListing(accessToken, listing.id)
        setListings((prev) =>
          prev.map((item) => (item.id === listing.id ? { ...item, hidden: !listing.hidden } : item)),
        )
      } else {
        const nextAvail = !listing.available
        await landlordService.setListingAvailability(accessToken, listing.id, nextAvail)
        setListings((prev) =>
          prev.map((item) => (item.id === listing.id ? { ...item, available: nextAvail } : item)),
        )
      }
    } catch {
      setActionError('Không thể cập nhật. Tin bị quản trị viên ẩn chỉ có thể được xử lý bởi quản trị viên.')
    }
  }

  return (
    <div className="space-y-6">
      {actionError && <p role="alert" className="text-red-700">{actionError}</p>}
      <PortalPageHeader
        title="Quản lý tin đăng"
        description="Theo dõi trạng thái kiểm duyệt, hiển thị công khai và cập nhật tình trạng phòng."
        actions={
          <Link
            to={`${basePath}/listings/new`}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[#2457D6] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
          >
            <Plus className="h-4 w-4" />
            <span>Đăng tin mới</span>
          </Link>
        }
      />

      {/* Uniform Filter & Search Bar */}
      <PortalContentCard>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr_1fr_0.9fr]">
          <div className="relative md:col-span-2 xl:col-span-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setPage(1)
              }}
              placeholder="Tìm theo tiêu đề tin..."
              aria-label="Tìm theo tiêu đề tin"
              className="h-10 w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3 text-[13.5px] text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Lọc theo kiểm duyệt"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter)
              setPage(1)
            }}
            className="h-10 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13.5px] font-medium text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none"
          >
            <option value="all">Kiểm duyệt: Tất cả</option>
            <option value={ListingStatus.Draft}>Bản nháp</option>
            <option value={ListingStatus.PendingReview}>Chờ duyệt</option>
            <option value={ListingStatus.Approved}>Đã duyệt</option>
            <option value={ListingStatus.Rejected}>Bị từ chối</option>
          </select>

          <select
            aria-label="Lọc theo hiển thị"
            value={visibilityFilter}
            onChange={(e) => {
              setVisibilityFilter(e.target.value as VisibilityFilter)
              setPage(1)
            }}
            className="h-10 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13.5px] font-medium text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none"
          >
            <option value="all">Hiển thị: Tất cả</option>
            <option value="visible">Đang hiển thị</option>
            <option value="hidden">Đang ẩn</option>
          </select>

          <select
            aria-label="Lọc theo tình trạng phòng"
            value={availabilityFilter}
            onChange={(e) => {
              setAvailabilityFilter(e.target.value as AvailabilityFilter)
              setPage(1)
            }}
            className="h-10 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13.5px] font-medium text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none"
          >
            <option value="all">Phòng: Tất cả</option>
            <option value="available">Còn phòng</option>
            <option value="unavailable">Hết phòng</option>
          </select>

          <select
            aria-label="Sắp xếp tin đăng"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
            className="h-10 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13.5px] font-medium text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none"
          >
            <option value="default">Sắp xếp: Mặc định</option>
            <option value="price_asc">Giá: Thấp đến cao</option>
            <option value="price_desc">Giá: Cao đến thấp</option>
          </select>
        </div>
      </PortalContentCard>

      {effectiveState === 'loading' ? (
        <div className="space-y-4" aria-label="Đang tải danh sách tin đăng">
          {[0, 1, 2].map((s) => (
            <div key={s} className="h-28 animate-pulse rounded-[18px] bg-white" />
          ))}
        </div>
      ) : null}

      {effectiveState === 'ready' ? (
        <>
          <div className="space-y-4">
            {pagedItems.map((listing) => {
              const modBadge = MODERATION_BADGE[listing.status]
              const imgUrl = resolveRenderableImageUrl(listing.images[0])
              return (
                <article
                  key={listing.id}
                  className="flex flex-col gap-4 rounded-[18px] border border-[#E2E8F0]/75 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex min-w-0 gap-4">
                    <div className="h-20 w-28 shrink-0 overflow-hidden rounded-[12px] bg-[#EFF6FF]">
                      {imgUrl ? (
                        <img src={imgUrl} alt={listing.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#2457D6]">
                          <BedDouble className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-[16.5px] font-bold text-[#0F172A]">
                        {listing.title}
                      </h2>
                      <p className="mt-1 text-[13.5px] text-[#64748B]">
                        <strong className="text-[#2457D6]">{formatRentVnd(listing.monthlyRentVnd)}</strong> ·{' '}
                        {formatSizeM2(listing.sizeM2)} · {listing.area?.name || listing.address}
                      </p>

                      {/* 3 clearly separated statuses */}
                      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11.5px]">
                        <span className={`rounded-full px-2.5 py-0.5 font-bold ${modBadge.className}`}>
                          Kiểm duyệt: {modBadge.label}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-semibold ${
                            listing.hidden
                              ? 'bg-[#F1F5F9] text-[#64748B]'
                              : 'bg-[#EFF6FF] text-[#2457D6]'
                          }`}
                        >
                          {listing.hidden ? 'Đang ẩn' : listing.available && listing.status === 'approved' ? 'Đang hiển thị' : 'Chưa công khai'}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                            listing.available
                              ? 'bg-[#CCFBF1] text-[#0F766E]'
                              : 'bg-[#F1F5F9] text-[#64748B]'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {listing.available ? 'Còn phòng' : 'Hết phòng'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link
                      to={listing.status === 'approved' && !listing.hidden && listing.available ? `/listings/${listing.id}` : `${basePath}/listings/${listing.id}/edit`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[#F8FAFC] px-3 text-[13px] font-semibold text-[#0F172A] hover:bg-[#EFF6FF]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Xem</span>
                    </Link>
                    <Link
                      to={`${basePath}/listings/${listing.id}/edit`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[#EFF6FF] px-3 text-[13px] font-semibold text-[#2457D6] hover:bg-[#DBEAFE]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Sửa</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPendingAction({ type: 'availability', listing })}
                      className="inline-flex h-9 items-center rounded-[9px] bg-[#F8FAFC] px-3 text-[13px] font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
                    >
                      {listing.available ? 'Hết phòng' : 'Còn phòng'}
                    </button>
                    {
                      <button
                        type="button"
                        onClick={() => setPendingAction({ type: 'hide', listing })}
                        className="inline-flex h-9 items-center gap-1 rounded-[9px] bg-[#FEE2E2]/70 px-3 text-[13px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>{listing.hidden ? 'Mở lại' : 'Ẩn tin'}</span>
                      </button>
                    }
                  </div>
                </article>
              )
            })}
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between pt-2 text-[13.5px]">
              <span className="text-[#64748B]">
                Trang {safePage} / {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 rounded-[9px] bg-white px-3 font-semibold text-[#0F172A] disabled:opacity-45"
                >
                  Trước
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-9 rounded-[9px] bg-white px-3 font-semibold text-[#0F172A] disabled:opacity-45"
                >
                  Sau
                </button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}

      {effectiveState === 'empty' ? (
        <PortalStatusBlock
          state="empty"
          title="Chưa có tin đăng phù hợp"
          description="Thử thay đổi bộ lọc hiện tại hoặc tạo tin đăng phòng trọ mới."
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Danh sách tin đăng đang được hoàn thiện"
          description="Khi chức năng liệt kê tin của chủ trọ sẵn sàng, toàn bộ tin đăng của bạn sẽ hiển thị tại đây."
        />
      ) : null}

      {effectiveState === 'error' ? (
        <PortalStatusBlock
          state="error"
          title="Chưa thể tải danh sách tin đăng"
          description="Vui lòng thử lại sau ít phút."
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.type === 'hide'
            ? pendingAction.listing.hidden ? 'Mở lại tin này?' : 'Ẩn tin đăng này?'
            : pendingAction?.listing.available
              ? 'Đánh dấu đã hết phòng?'
              : 'Mở lại tình trạng còn phòng?'
        }
        description={
          pendingAction?.type === 'hide'
            ? pendingAction.listing.hidden ? 'Chỉ tin đã duyệt và còn phòng mới được hiển thị.' : `Tin "${pendingAction.listing.title}" sẽ không còn hiển thị công khai.`
            : 'Tình trạng phòng sẽ được cập nhật ngay trên tin đăng của bạn.'
        }
        confirmLabel="Xác nhận"
        tone={pendingAction?.type === 'hide' ? 'danger' : 'primary'}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  )
}
