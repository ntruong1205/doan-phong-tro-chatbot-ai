import { useMemo, useState } from 'react'
import { Eye, EyeOff, Star, UserRound, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import {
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
import type { AdminReviewRecord } from '../../types/admin'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const PAGE_SIZE = 4
const EMPTY_REVIEWS: AdminReviewRecord[] = []

export function AdminReviewsPage() {
  const location = useLocation()
  const targetId = new URLSearchParams(location.search).get('targetId')
  const basePath = resolvePortalBasePath(location.pathname, 'admin')
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview')
  const previewContext = useAdminPreview()
  const activePreview = isPreview ? previewContext : null

  const [previewReviews, setPreviewReviews] = useState<AdminReviewRecord[]>(
    () => activePreview?.reviews ?? [],
  )
  const [previewNotice, setPreviewNotice] = useState<string | null>(null)
  const [ratingFilter, setRatingFilter] = useState<'all' | number>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'visible' | 'hidden'>('all')
  const [page, setPage] = useState(1)
  const [detailReview, setDetailReview] = useState<AdminReviewRecord | null>(null)
  const [hideTarget, setHideTarget] = useState<AdminReviewRecord | null>(null)

  const live = useAdminCollection(Boolean(activePreview), adminService.listReviews, EMPTY_REVIEWS)
  const reviews = activePreview ? previewReviews : live.items

  const filtered = useMemo(
    () =>
      reviews.filter((r) => {
        if (targetId && r.id !== targetId) return false
        if (ratingFilter !== 'all' && r.rating !== ratingFilter) return false
        if (statusFilter === 'visible' && r.hidden) return false
        if (statusFilter === 'hidden' && !r.hidden) return false
        return true
      }),
    [reviews, ratingFilter, statusFilter, targetId],
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedReviews = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const effectiveState: PortalBlockState | 'ready' = !activePreview && live.status !== 'ready'
    ? live.status
    : filtered.length ? 'ready' : 'empty'

  const handleHideReview = async (reason: string) => {
    if (!hideTarget) return
    const target = hideTarget
    if (!activePreview) {
      if (!live.accessToken) return
      await adminService.hideContent(live.accessToken, 'reviews', target.id, reason)
      live.reload()
    } else setPreviewReviews((prev) =>
      prev.map((r) => (r.id === target.id ? { ...r, hidden: true, hiddenReason: reason } : r)),
    )
    setHideTarget(null)
    setPreviewNotice(`Đã ẩn đánh giá tại "${target.listingTitle}".`)
  }

  return (
    <div className="space-y-5">
      <PortalPageHeader
        compact
        title="Quản lý đánh giá"
        description="Kiểm tra các đánh giá từ sinh viên và ẩn những nhận xét vi phạm tiêu chuẩn cộng đồng."
      />

      <AdminPreviewBanner show={Boolean(activePreview)} notice={previewNotice} />
      {targetId && <Link className="text-sm font-semibold text-[#2457D6]" to={`${basePath}/reviews`}>Xem tất cả đánh giá</Link>}
      {!activePreview && previewNotice && <p role="status" className="text-sm text-[#0F766E]">{previewNotice}</p>}
      {effectiveState === 'loading' && <PortalStatusBlock state="loading" title="Đang tải dữ liệu" description="Vui lòng chờ." />}
      {effectiveState === 'error' && <PortalStatusBlock state="error" title="Chưa tải được dữ liệu" description="Thử kết nối lại." onRetry={live.reload} />}

      <PortalContentCard compact>
        <div className="grid gap-3 sm:grid-cols-2 lg:max-w-[480px]">
          <select
            aria-label="Lọc theo số sao"
            value={ratingFilter}
            onChange={(e) => {
              setRatingFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Số sao: Tất cả</option>
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>
                {s} sao
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter)
              setPage(1)
            }}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="visible">Đang hiển thị</option>
            <option value="hidden">Đã ẩn</option>
          </select>
        </div>
      </PortalContentCard>

      {effectiveState === 'ready' ? (
        <PortalContentCard compact>
          <div className="divide-y divide-[#F1F5F9]">
            {pagedReviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-start lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-bold text-[#92400E]">
                      <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {review.rating}/5
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        review.hidden
                          ? 'bg-[#FEE2E2] text-[#B91C1C]'
                          : 'bg-[#CCFBF1] text-[#0F766E]'
                      }`}
                    >
                      {review.hidden ? 'Đã ẩn' : 'Đang hiển thị'}
                    </span>
                    {review.authorName ? (
                      <span className="inline-flex items-center gap-1 text-[#475569]">
                        <UserRound className="h-3.5 w-3.5 text-[#94A3B8]" />
                        {review.authorName}
                      </span>
                    ) : null}
                    <span className="text-[#94A3B8]">• {review.createdAt}</span>
                  </div>

                  <h2 className="mt-2 text-[15.5px] font-bold text-[#0F172A]">
                    {review.listingTitle}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#334155]">
                    {review.comment}
                  </p>
                  {review.hiddenReason ? (
                    <p className="mt-1 text-[12.5px] font-medium text-[#B91C1C]">
                      Lý do ẩn: {review.hiddenReason}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailReview(review)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[#E2E8F0] bg-white px-3 text-[13px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Chi tiết</span>
                  </button>
                  {!review.hidden ? (
                    <button
                      type="button"
                      onClick={() => setHideTarget(review)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[#FEE2E2]/80 px-3 text-[13px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Ẩn đánh giá</span>
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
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
          title="Không có đánh giá phù hợp"
          description="Thử chọn bộ lọc số sao hoặc trạng thái khác."
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Danh sách quản lý đánh giá đang được hoàn thiện"
          description="Khi hệ thống đánh giá sẵn sàng, quản trị viên có thể xem chi tiết và ẩn đánh giá vi phạm tại đây."
        />
      ) : null}

      {detailReview ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết đánh giá"
        >
          <div className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-[20px] bg-white p-6 [overflow-wrap:anywhere] shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#0F172A]">Chi tiết đánh giá</h2>
              <button
                type="button"
                onClick={() => setDetailReview(null)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 font-bold text-[#0F172A]">{detailReview.listingTitle}</p>
            <p className="mt-1 text-[13px] text-[#64748B]">
              {detailReview.authorName ? `${detailReview.authorName} · ` : ''}
              {detailReview.rating}/5 sao · {detailReview.createdAt}
            </p>
            <p className="mt-3 rounded-[12px] bg-[#F8FAFC] p-4 text-[14px] leading-relaxed text-[#334155]">
              {detailReview.comment}
            </p>
            {detailReview.authorId && <Link className="mt-3 block text-sm font-semibold text-[#2457D6]" to={`${basePath}/users?targetId=${encodeURIComponent(detailReview.authorId)}`}>
              Mở tài khoản #{detailReview.authorId}
            </Link>}
            {detailReview.hiddenReason ? (
              <p className="mt-3 rounded-[10px] bg-[#FEE2E2]/75 p-3 text-[13px] text-[#B91C1C]">
                Đã ẩn: {detailReview.hiddenReason}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <ReasonActionModal
        open={Boolean(hideTarget)}
        title="Ẩn đánh giá vi phạm"
        targetLabel={hideTarget?.listingTitle ?? ''}
        reasonLabel="Lý do ẩn đánh giá"
        confirmTitle="Xác nhận ẩn đánh giá này?"
        confirmDescription="Đánh giá sẽ không còn hiển thị công khai trên trang phòng trọ."
        submitLabel="Ẩn đánh giá"
        onSubmit={handleHideReview}
        onClose={() => setHideTarget(null)}
      />
    </div>
  )
}
