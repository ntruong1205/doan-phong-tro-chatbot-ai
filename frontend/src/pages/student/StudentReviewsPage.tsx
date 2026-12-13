import { useState } from 'react'
import { Pencil, Search, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ReviewFormModal } from '../../components/listings/ReviewFormModal'
import {
  PortalContentCard,
  PortalPageHeader,
  PortalStatusBlock,
} from '../../components/student/PortalPrimitives'
import { usePortalRows } from '../../hooks/usePortalRows'
import { useAuth } from '../../hooks/useAuth'
import { apiRequest } from '../../services/apiClient'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'

interface StudentReviewRecord {
  id: string
  listingId: string
  listingTitle: string
  hidden?: boolean
  rating: number
  comment: string
  createdAt: string
}

export function StudentReviewsPage() {
  const { accessToken } = useAuth()
  const { loadState, rows, reload } = usePortalRows<StudentReviewRecord>('/reviews/mine')
  const reviews = rows.map(row => ({ ...row, listingTitle: 'Phòng #' + row.listingId }))
  const [editingReview, setEditingReview] = useState<StudentReviewRecord | null>(null)

  const effectiveState: PortalBlockState | 'ready' =
    loadState === 'ready' && reviews.length === 0 ? 'empty' : loadState

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Đánh giá của tôi"
        description="Xem lại nhận xét 1–5 sao bạn đã chia sẻ cho những phòng trọ từng tìm hiểu hoặc thuê ở."
      />

      {effectiveState === 'loading' ? (
        <div className="space-y-4" aria-label="Đang tải đánh giá của bạn">
          {[0, 1].map((skeleton) => (
            <div
              key={skeleton}
              className="rounded-[18px] border border-[#E2E8F0]/75 bg-white p-6"
            >
              <div className="h-4 w-1/4 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="mt-3 h-12 w-full animate-pulse rounded bg-[#F1F5F9]" />
            </div>
          ))}
        </div>
      ) : null}

      {effectiveState === 'ready' ? (
        <div className="space-y-4">
          {reviews.map((review) => (
            <PortalContentCard key={review.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <Link
                    to={`/listings/${review.listingId}`}
                    className="text-[16.5px] font-bold text-[#0F172A] hover:text-[#2457D6]"
                  >
                    {review.listingTitle}
                  </Link>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex items-center gap-0.5" aria-label={`${review.rating} trên 5 sao`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= review.rating
                              ? 'fill-[#F59E0B] text-[#F59E0B]'
                              : 'text-[#CBD5E1]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[12.5px] text-[#64748B]">• {new Date(review.createdAt).toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={review.hidden} onClick={() => setEditingReview(review)}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] bg-[#EFF6FF] px-3.5 text-[13px] font-semibold text-[#2457D6] hover:bg-[#DBEAFE]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Chỉnh sửa</span>
                </button>
              </div>
              <p className="mt-3 text-[14px] leading-relaxed text-[#334155]">{review.comment}</p>
            </PortalContentCard>
          ))}
        </div>
      ) : null}

      {effectiveState === 'empty' ? (
        <PortalStatusBlock
          state="empty"
          title="Bạn chưa có đánh giá nào"
          description="Sau khi xem hoặc thuê phòng, bạn có thể để lại nhận xét khách quan tại trang chi tiết phòng."
          action={
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              <Search className="h-4 w-4" />
              <span>Xem phòng</span>
            </Link>
          }
        />
      ) : null}


      {effectiveState === 'error' ? (
        <PortalStatusBlock
          state="error"
          title="Chưa thể tải danh sách đánh giá"
          description="Vui lòng thử lại sau ít phút."
        />
      ) : null}

      <PortalContentCard>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#EFF6FF] text-[#2457D6]">
            <Star className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-[16px] font-bold leading-[1.35] text-[#0F172A]">
              Quy tắc đánh giá minh bạch
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.6] text-[#64748B]">
              Mỗi tài khoản chỉ gửi tối đa một đánh giá (1–5 sao kèm nhận xét) cho mỗi phòng trọ và có thể chỉnh sửa khi cần thiết.
            </p>
          </div>
        </div>
      </PortalContentCard>

      <ReviewFormModal
        key={editingReview?.id ?? 'closed'}
        open={Boolean(editingReview)}
        onSubmit={async input => {
          if (!editingReview || !accessToken) throw new Error('Vui lòng đăng nhập lại.')
          await apiRequest('/reviews', { method: 'PATCH', token: accessToken,
            body: { listingId: editingReview.listingId, ...input } })
          setEditingReview(null)
          reload()
        }}
        listingTitle={editingReview?.listingTitle ?? ''}
        mode="edit"
        initialRating={editingReview?.rating ?? 0}
        initialComment={editingReview?.comment ?? ''}
        onClose={() => setEditingReview(null)}
      />
    </div>
  )
}
