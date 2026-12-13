import { useMemo, useState } from 'react'
import { Building2, Eye, EyeOff, MapPin, Search, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminPagination,
  AdminPreviewBanner,
} from '../../components/admin/AdminUiPrimitives'
import { ReasonActionModal } from '../../components/admin/ReasonActionModal'
import {
  PortalContentCard,
  PortalPageHeader,
  PortalStatusBlock,
} from '../../components/student/PortalPrimitives'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'
import { useAdminPreview } from '../../contexts/adminPreviewContextObject'
import { useAdminCollection } from '../../hooks/useAdminCollection'
import { adminService } from '../../services/adminService'
import type { AdminListingRecord } from '../../types/admin'
import { ListingStatus } from '../../types/api'
import { formatRentVnd, formatSizeM2, resolveRenderableImageUrl } from '../../utils/format'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const STATUS_BADGE: Record<ListingStatus, { label: string; className: string }> = {
  draft: { label: 'Bản nháp', className: 'bg-[#F1F5F9] text-[#475569]' },
  pending_review: { label: 'Chờ duyệt', className: 'bg-[#FEF3C7] text-[#B45309]' },
  approved: { label: 'Đã duyệt', className: 'bg-[#CCFBF1] text-[#0F766E]' },
  rejected: { label: 'Bị từ chối', className: 'bg-[#FEE2E2] text-[#B91C1C]' },
}

const PAGE_SIZE = 5
const EMPTY_LISTINGS: AdminListingRecord[] = []

function isPublic(listing: AdminListingRecord) {
  return listing.public ?? (!listing.hidden && listing.available && listing.status === 'approved')
}

export function AdminListingsPage() {
  const location = useLocation()
  const targetId = new URLSearchParams(location.search).get('targetId')
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const [previewItems, setPreviewItems] = useState<AdminListingRecord[]>(
    () => activePreview?.listings ?? [],
  )
  const [previewNotice, setPreviewNotice] = useState<string | null>(null)
  const [keyword, setKeyword] = useState('')
  const [areaFilter, setAreaFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | ListingStatus>('all')
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all')
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all')
  const [sortOrder, setSortOrder] = useState<'default' | 'price_asc' | 'price_desc'>('default')
  const [page, setPage] = useState(1)
  const [detailTarget, setDetailTarget] = useState<AdminListingRecord | null>(null)
  const [hideTarget, setHideTarget] = useState<AdminListingRecord | null>(null)

  const live = useAdminCollection(Boolean(activePreview), adminService.listListings, EMPTY_LISTINGS)
  const items = activePreview ? previewItems : live.items

  const areas = useMemo(() => {
    const map = new Map<string, string>()
    for (const item of items) {
      if (item.area) map.set(item.area.id, item.area.name)
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [items])

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    const base = items.filter((item) => {
      if (targetId && item.id !== targetId) return false
      if (q && !item.id.includes(q) && !item.title.toLowerCase().includes(q) && !item.address.toLowerCase().includes(q)) {
        return false
      }
      if (areaFilter && item.area?.id !== areaFilter) return false
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (visibilityFilter === 'visible' && !isPublic(item)) return false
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
  }, [items, keyword, areaFilter, statusFilter, visibilityFilter, availabilityFilter, sortOrder, targetId])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const effectiveState: PortalBlockState | 'ready' = !activePreview && live.status !== 'ready'
    ? live.status
    : filtered.length ? 'ready' : 'empty'

  const handleHideListing = async (reason: string) => {
    if (!hideTarget) return
    const target = hideTarget
    if (!activePreview) {
      if (!live.accessToken) return
      await adminService.hideContent(live.accessToken, 'listings', target.id, reason)
      live.reload()
    } else setPreviewItems((prev) =>
      prev.map((row) => (row.id === target.id ? { ...row, hidden: true } : row)),
    )
    setHideTarget(null)
    setPreviewNotice(`Đã ẩn tin "${target.title}" (${reason}).`)
  }

  return (
    <div className="space-y-5">
      <PortalPageHeader
        compact
        title="Quản lý tin đăng"
        description="Tra cứu toàn bộ tin đăng trên hệ thống, kiểm tra trạng thái hiển thị và ẩn tin vi phạm."
      />

      <AdminPreviewBanner show={Boolean(activePreview)} notice={previewNotice} />
      {targetId && <Link className="text-sm font-semibold text-[#2457D6]" to={`${basePath}/listings`}>Xem tất cả tin</Link>}
      {!activePreview && previewNotice && <p role="status" className="text-sm text-[#0F766E]">{previewNotice}</p>}
      {effectiveState === 'loading' && <PortalStatusBlock state="loading" title="Đang tải dữ liệu" description="Vui lòng chờ." />}
      {effectiveState === 'error' && <PortalStatusBlock state="error" title="Chưa tải được dữ liệu" description="Thử kết nối lại." onRetry={live.reload} />}

      <PortalContentCard compact>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_0.95fr]">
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
              className={`${ADMIN_INPUT_CLASS} pl-10 pr-3`}
            />
          </div>

          <select
            aria-label="Khu vực"
            value={areaFilter}
            disabled={areas.length === 0}
            onChange={(e) => {
              setAreaFilter(e.target.value)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="">{areas.length > 0 ? 'Khu vực: Tất cả' : 'Khu vực'}</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Kiểm duyệt"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Kiểm duyệt: Tất cả</option>
            <option value={ListingStatus.Draft}>Bản nháp</option>
            <option value={ListingStatus.PendingReview}>Chờ duyệt</option>
            <option value={ListingStatus.Approved}>Đã duyệt</option>
            <option value={ListingStatus.Rejected}>Bị từ chối</option>
          </select>

          <select
            aria-label="Hiển thị"
            value={visibilityFilter}
            onChange={(e) => {
              setVisibilityFilter(e.target.value as typeof visibilityFilter)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Hiển thị: Tất cả</option>
            <option value="visible">Đang hiển thị</option>
            <option value="hidden">Đã ẩn</option>
          </select>

          <select
            aria-label="Tình trạng phòng"
            value={availabilityFilter}
            onChange={(e) => {
              setAvailabilityFilter(e.target.value as typeof availabilityFilter)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Phòng: Tất cả</option>
            <option value="available">Còn phòng</option>
            <option value="unavailable">Hết phòng</option>
          </select>

          <select
            aria-label="Sắp xếp"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="default">Mặc định</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </div>
      </PortalContentCard>

      {effectiveState === 'ready' ? (
        <PortalContentCard compact>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-[13.5px]">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11.5px] font-bold uppercase tracking-[0.05em] text-[#64748B]">
                <tr>
                  <th className="rounded-l-[10px] px-3.5 py-3">Tin đăng</th>
                  <th className="px-3.5 py-3">Khu vực</th>
                  <th className="px-3.5 py-3">Giá thuê</th>
                  <th className="px-3.5 py-3">Kiểm duyệt</th>
                  <th className="px-3.5 py-3">Hiển thị / Phòng</th>
                  <th className="rounded-r-[10px] px-3.5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {pagedItems.map((listing) => {
                  const badge = STATUS_BADGE[listing.status]
                  const thumb = resolveRenderableImageUrl(listing.images[0])
                  return (
                    <tr key={listing.id} className="transition-colors hover:bg-[#F8FAFC]/80">
                      <td className="px-3.5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-14 shrink-0 overflow-hidden rounded-[8px] bg-[#EFF6FF]">
                            {thumb ? (
                              <img src={thumb} alt={listing.title} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[#2457D6]">
                                <Building2 className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 max-w-[260px]">
                            <p className="truncate font-semibold text-[#0F172A]">{listing.title}</p>
                            <p className="mt-0.5 truncate text-[12px] text-[#64748B]">
                              {formatSizeM2(listing.sizeM2)} · {listing.ownerName ?? 'Chủ trọ'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3.5 py-3.5 text-[#475569]">
                        {listing.area?.name || listing.address}
                      </td>
                      <td className="px-3.5 py-3.5 font-bold text-[#2457D6]">
                        {formatRentVnd(listing.monthlyRentVnd)}
                      </td>
                      <td className="px-3.5 py-3.5">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${badge.className}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-3.5 py-3.5 text-[12.5px]">
                        <span
                          className={`font-semibold ${
                            isPublic(listing) ? 'text-[#0F766E]' : 'text-[#B91C1C]'
                          }`}
                        >
                          {listing.hidden ? 'Đã ẩn' : isPublic(listing) ? 'Công khai' : 'Chưa công khai'}
                        </span>
                        <span className="text-[#94A3B8]"> · </span>
                        <span className="text-[#475569]">
                          {listing.available ? 'Còn phòng' : 'Hết phòng'}
                        </span>
                      </td>
                      <td className="px-3.5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {activePreview ? (
                            <button
                              type="button"
                              onClick={() => setDetailTarget(listing)}
                              className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 text-[12.5px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Xem</span>
                            </button>
                          ) : (
                            <Link
                              to={`/listings/${listing.id}`}
                              className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 text-[12.5px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Xem</span>
                            </Link>
                          )}
                          {!listing.hidden ? (
                            <button
                              type="button"
                              onClick={() => setHideTarget(listing)}
                              className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-[#FEE2E2]/80 px-2.5 text-[12.5px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                            >
                              <EyeOff className="h-3.5 w-3.5" />
                              <span>Ẩn tin</span>
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <AdminPagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </PortalContentCard>
      ) : null}

      {effectiveState === 'empty' ? (
        <PortalStatusBlock
          state="empty"
          title="Không tìm thấy tin đăng phù hợp"
          description="Thử thay đổi bộ lọc hiện tại để xem thêm kết quả."
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Danh sách quản lý tin đăng toàn hệ thống đang được hoàn thiện"
          description="Khi chức năng truy vấn toàn bộ tin đăng cho quản trị viên sẵn sàng, bảng dữ liệu và thao tác ẩn tin vi phạm sẽ hiển thị tại đây."
        />
      ) : null}

      {detailTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết tin đăng"
        >
          <div className="w-full max-w-[520px] rounded-[20px] bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${STATUS_BADGE[detailTarget.status].className}`}>
                  {STATUS_BADGE[detailTarget.status].label} · v{detailTarget.version}
                </span>
                <h2 className="mt-2 text-[18px] font-bold text-[#0F172A]">{detailTarget.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-[13.5px]">
              <div className="flex flex-wrap gap-4 text-[#475569]">
                <span>
                  Giá thuê: <strong className="text-[#2457D6]">{formatRentVnd(detailTarget.monthlyRentVnd)}</strong>
                </span>
                <span>
                  Diện tích: <strong>{formatSizeM2(detailTarget.sizeM2)}</strong>
                </span>
              </div>
              <p className="flex items-start gap-1.5 text-[#475569]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
                <span>{detailTarget.address}</span>
              </p>
              <p className="rounded-[12px] bg-[#F8FAFC] p-3.5 text-[#334155]">{detailTarget.description}</p>
            </div>
          </div>
        </div>
      ) : null}

      <ReasonActionModal
        open={Boolean(hideTarget)}
        title="Ẩn tin đăng vi phạm"
        targetLabel={hideTarget?.title ?? ''}
        reasonLabel="Lý do ẩn tin đăng"
        reasonPlaceholder="Nêu rõ nội dung vi phạm hoặc lý do tạm ẩn..."
        confirmTitle="Xác nhận ẩn tin đăng này?"
        confirmDescription="Tin sẽ bị ẩn khỏi kết quả tìm kiếm công khai nhưng không bị xóa vĩnh viễn."
        submitLabel="Ẩn tin đăng"
        onSubmit={handleHideListing}
        onClose={() => setHideTarget(null)}
      />
    </div>
  )
}
