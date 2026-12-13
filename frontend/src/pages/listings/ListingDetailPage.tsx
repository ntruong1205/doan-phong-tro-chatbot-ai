import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  BedDouble,
  CheckCircle2,
  ChevronRight,
  Flag,
  Heart,
  Lock,
  MapPin,
  Maximize2,
  MessageSquare,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ReviewFormModal } from '../../components/listings/ReviewFormModal'
import { ViolationReportModal } from '../../components/listings/ViolationReportModal'
import { RoomMap } from '../../components/map/RoomMap'
import { useAuth } from '../../hooks/useAuth'
import { useSaveRoom } from '../../hooks/useSaveRoom'
import { ApiClientError, apiRequest } from '../../services/apiClient'
import { listingsService, type PublicReviews } from '../../services/listingsService'
import type { Listing } from '../../types/api'
import { formatRentVnd, formatSizeM2, resolveRenderableImageUrl } from '../../utils/format'
import { parseListingCoordinates } from '../../utils/listingFilters'

interface DetailSnapshot {
  id: string
  listing: Listing | null
  status: 'ready' | 'error' | 'unavailable'
}

export function ListingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const { status: authStatus, user, accessToken } = useAuth()
  const isAuthenticated = authStatus === 'authenticated'
  const canContribute = user?.role === 'student'

  const [snapshot, setSnapshot] = useState<DetailSnapshot | null>(null)
  const [tick, setTick] = useState(0)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const { save, favoriteHint: saveNotice } = useSaveRoom(id)
  const [contact, setContact] = useState<{ key: string; value: string }>()
  const key = user?.id + '/' + id
  const contactNotice = contact?.key === key ? contact.value : ''
  const reveal = async () => {
    if (!canContribute || !accessToken) return setContact({ key, value: 'Chỉ sinh viên mới được xem liên hệ.' })
    try {
      const data = await apiRequest<{ contact: string }>('/listings/' + id + '/contact', { token: accessToken })
      setContact({ key, value: data.contact })
    } catch { setContact({ key, value: 'Chưa lấy được thông tin liên hệ.' }) }
  }
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [reportTarget, setReportTarget] = useState<{ id: string; type: 'listing' | 'review'; title: string } | null>(null)
  const [reviewsState, setReviewsState] = useState<{ id: string; result: PublicReviews | null } | null>(null)
  const [reviewTick, setReviewTick] = useState(0)
  const [reportedNotice, setReportedNotice] = useState(false)

  useEffect(() => {
    if (!id) return
    const request = new AbortController()
    listingsService.getReviews(id, request.signal)
      .then((result) => { if (!request.signal.aborted) setReviewsState({ id, result }) })
      .catch(() => { if (!request.signal.aborted) setReviewsState({ id, result: null }) })
    return () => request.abort()
  }, [id, reviewTick])

  const reviews = reviewsState?.id === id ? reviewsState?.result : undefined

  useEffect(() => {
    if (!id) return undefined
    const controller = new AbortController()

    listingsService
      .getPublicListing(id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setSnapshot({ id, listing: data, status: 'ready' })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiClientError && error.isUnavailable) {
          setSnapshot({ id, listing: null, status: 'unavailable' })
          return
        }
        setSnapshot({ id, listing: null, status: 'error' })
      })

    return () => controller.abort()
  }, [id, tick])

  const status: 'loading' | 'ready' | 'error' | 'unavailable' = !id
    ? 'error'
    : !snapshot || snapshot.id !== id
      ? 'loading'
      : snapshot.status

  const listing = snapshot && snapshot.id === id ? snapshot.listing : null

  const renderableImages = useMemo(() => {
    if (!listing) return []
    return listing.images
      .map((key) => resolveRenderableImageUrl(key))
      .filter((url): url is string => Boolean(url))
  }, [listing])

  const coords = useMemo(() => (listing ? parseListingCoordinates(listing) : null), [listing])

  const safeImageIndex =
    renderableImages.length > 0 ? Math.min(activeImageIndex, renderableImages.length - 1) : 0

  const redirectToAuth = () => {
    navigate('/auth', { state: { from: location } })
  }

  return (
    <section className="roomie-container min-h-[calc(100vh-180px)] py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#64748B]">
        <Link to="/" className="font-medium hover:text-[#2457D6]">
          Trang chủ
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
        <Link to="/rooms" className="font-medium hover:text-[#2457D6]">
          Tìm phòng
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
        <span className="truncate font-semibold text-[#0F172A]">
          {listing ? listing.title : 'Chi tiết phòng'}
        </span>
      </nav>

      {status === 'loading' ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.45fr_0.85fr]" aria-label="Đang tải chi tiết phòng">
          <div className="space-y-5">
            <div className="aspect-[16/9] animate-pulse rounded-[18px] bg-[#E2E8F0]" />
            <div className="h-8 w-3/4 animate-pulse rounded bg-[#E2E8F0]" />
            <div className="h-5 w-1/2 animate-pulse rounded bg-[#E2E8F0]" />
            <div className="h-32 animate-pulse rounded-[16px] bg-white" />
          </div>
          <div className="h-64 animate-pulse rounded-[18px] bg-white" />
        </div>
      ) : null}

      {status === 'unavailable' || status === 'error' ? (
        <div
          role="alert"
          className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[16px] bg-white px-6 py-7 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
              <AlertCircle className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-[17px] font-bold text-[#0F172A]">
                {status === 'unavailable'
                  ? 'Hệ thống phòng trọ tạm thời gián đoạn'
                  : 'Chưa thể hiển thị thông tin phòng'}
              </h1>
              <p className="mt-0.5 text-[13.5px] text-[#64748B]">
                {status === 'unavailable'
                  ? 'Không thể kết nối tới dịch vụ dữ liệu vào lúc này. Vui lòng thử lại sau ít phút.'
                  : 'Phòng trọ có thể đã bị ẩn, hết phòng hoặc đường dẫn không hợp lệ.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTick((prev) => prev + 1)}
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-4 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Thử lại</span>
            </button>
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center rounded-[10px] bg-[#EFF6FF] px-4 text-[13.5px] font-semibold text-[#2457D6] hover:bg-[#DBEAFE]"
            >
              Về danh sách phòng
            </Link>
          </div>
        </div>
      ) : null}

      {status === 'ready' && listing ? (
        <>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.45fr_0.85fr] lg:items-start">
            {/* Left main column */}
            <div className="space-y-8">
              {/* Gallery */}
              <div className="space-y-3">
                <div className="overflow-hidden rounded-[18px] bg-[#EFF6FF]">
                  {renderableImages.length > 0 ? (
                    <img
                      src={renderableImages[safeImageIndex]}
                      alt={`${listing.title} — ảnh ${safeImageIndex + 1}`}
                      className="aspect-[16/9] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] px-6 text-center">
                      <BedDouble className="h-10 w-10 text-[#2457D6]" />
                      <p className="text-[14px] font-semibold text-[#1E3A8A]">
                        Hình ảnh phòng đang được cập nhật
                      </p>
                      <p className="max-w-[360px] text-[12.5px] text-[#475569]">
                        Chủ trọ chưa cung cấp đường dẫn ảnh hiển thị trực tiếp cho tin đăng này.
                      </p>
                    </div>
                  )}
                </div>

                {renderableImages.length > 1 ? (
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {renderableImages.map((url, index) => (
                      <button
                        key={`${url}-${index}`}
                        type="button"
                        onClick={() => setActiveImageIndex(index)}
                        className={`h-16 w-24 shrink-0 overflow-hidden rounded-[10px] border-2 transition-all ${
                          index === safeImageIndex
                            ? 'border-[#2457D6]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Header Info */}
              <div className="rounded-[18px] bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-[12px] font-semibold text-[#2457D6]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Đã kiểm duyệt
                    </span>
                    {listing.available !== undefined ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold ${
                          listing.available
                            ? 'bg-[#CCFBF1] text-[#0F766E]'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {listing.available ? 'Còn phòng' : 'Đã hết phòng'}
                      </span>
                    ) : null}
                  </div>

                  {(!isAuthenticated || canContribute) && <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        redirectToAuth()
                        return
                      }
                      setReportedNotice(false)
                      setReportTarget({ id: listing.id, type: 'listing', title: listing.title })
                    }}
                    className="inline-flex items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-[12.5px] font-semibold text-[#64748B] transition-colors hover:bg-[#FEE2E2]/60 hover:text-[#B91C1C]"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>Báo cáo vi phạm</span>
                  </button>}
                </div>

                <h1 className="mt-4 text-[26px] font-extrabold tracking-[-0.03em] leading-snug text-[#0F172A] sm:text-[32px]">
                  {listing.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b border-[#F1F5F9] pb-5">
                  <div>
                    <span className="text-[26px] font-extrabold tracking-[-0.02em] text-[#2457D6]">
                      {formatRentVnd(listing.monthlyRentVnd)}
                    </span>
                    <span className="text-[14px] font-medium text-[#64748B]"> / tháng</span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#334155]">
                    <Maximize2 className="h-4 w-4 text-[#2457D6]" />
                    {formatSizeM2(listing.sizeM2)}
                  </span>
                </div>

                <div className="mt-5 flex items-start gap-2.5 text-[14.5px] text-[#475569]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
                  <span>
                    {listing.area?.name ? `${listing.area.name} · ${listing.address}` : listing.address}
                  </span>
                </div>

                {/* Description */}
                <div className="mt-7">
                  <h2 className="text-[17px] font-bold text-[#0F172A]">Mô tả phòng</h2>
                  <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.75] text-[#334155]">
                    {listing.description}
                  </p>
                </div>

                {/* Amenities */}
                <div className="mt-8 border-t border-[#F1F5F9] pt-6">
                  <h2 className="text-[17px] font-bold text-[#0F172A]">Tiện ích đi kèm</h2>
                  {listing.amenities && listing.amenities.length > 0 ? (
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {listing.amenities.map((amenity) => (
                        <span
                          key={amenity.id}
                          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#F8FAFC] px-3.5 py-2 text-[13.5px] font-medium text-[#0F172A]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2457D6]" />
                          <span>{amenity.name}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[14px] text-[#64748B]">
                      Chủ trọ chưa cập nhật danh sách tiện ích chi tiết cho phòng này.
                    </p>
                  )}
                </div>
              </div>

              {/* Map Location */}
              <div className="rounded-[18px] bg-white p-6 sm:p-8">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[17px] font-bold text-[#0F172A]">Vị trí trên bản đồ</h2>
                    <p className="mt-0.5 text-[13.5px] text-[#64748B]">{listing.address}</p>
                  </div>
                </div>

                {coords ? (
                  <RoomMap
                    listings={[listing]}
                    selectedId={listing.id}
                    heightClass="h-[320px]"
                    showDetailLink={false}
                  />
                ) : (
                  <div className="flex items-center gap-3 rounded-[14px] bg-[#F8FAFC] px-5 py-5 text-[14px] text-[#64748B]">
                    <MapPin className="h-5 w-5 shrink-0 text-[#2457D6]" />
                    <span>Phòng này chưa có tọa độ hiển thị trên bản đồ.</span>
                  </div>
                )}
              </div>

              {/* Reviews section */}
              <div className="rounded-[18px] bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Star className="h-5 w-5 text-[#2457D6]" />
                    <h2 className="text-[17px] font-bold text-[#0F172A]">Đánh giá từ sinh viên</h2>
                  </div>

                  {(!isAuthenticated || canContribute) && <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        redirectToAuth()
                        return
                      }
                      setReviewModalOpen(true)
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#EFF6FF] px-3.5 text-[13px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
                  >
                    <Star className="h-3.5 w-3.5" />
                    <span>{isAuthenticated ? 'Viết đánh giá' : 'Đăng nhập để đánh giá'}</span>
                  </button>}
                </div>

                {reportedNotice && <p role="status" className="mt-3 text-sm text-[#0F766E]">Đã gửi báo cáo.</p>}
                {reviews?.averageRating != null && (
                  <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                    {reviews.averageRating.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} / 5 · {reviews.sampleSize} đánh giá
                  </p>
                )}
                {reviews?.items.length ? (
                  <ul className="mt-4 divide-y divide-[#E2E8F0]">
                    {reviews.items.map((review) => (
                      <li key={review.id} className="py-3">
                        <p className="text-sm font-semibold text-[#2457D6]">{review.rating} / 5 sao</p>
                        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#334155]">{review.comment}</p>
                        {canContribute && (
                          <button type="button" className="mt-2 text-sm font-semibold text-[#B91C1C]" onClick={() => {
                            setReportedNotice(false)
                            setReportTarget({ id: review.id, type: 'review', title: listing.title })
                          }}>Báo cáo đánh giá</button>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-3 text-sm text-[#64748B]">
                  {reviews === undefined ? 'Đang tải đánh giá…' : reviews === null ? 'Chưa tải được đánh giá.' : 'Phòng chưa có đánh giá.'}
                </p>}
              </div>
            </div>

            {/* Right sticky sidebar: Save & Contact Landlord */}
            <aside className="space-y-4 lg:sticky lg:top-[98px]">
              <div className="rounded-[18px] bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.05)]">
                <div className="flex items-baseline justify-between border-b border-[#F1F5F9] pb-4">
                  <div>
                    <p className="text-[12px] font-semibold text-[#64748B]">Giá thuê hàng tháng</p>
                    <p className="mt-1 text-[24px] font-extrabold tracking-[-0.02em] text-[#2457D6]">
                      {formatRentVnd(listing.monthlyRentVnd)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        redirectToAuth()
                        return
                      }
                      void save()
                    }}
                    aria-label="Lưu phòng"
                    className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#EFF6FF] px-4 text-[13.5px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
                  >
                    <Heart className="h-4 w-4" />
                    <span>Lưu phòng</span>
                  </button>
                </div>

                {saveNotice ? (
                  <p className="mt-3 rounded-[10px] bg-[#EFF6FF] px-3.5 py-2.5 text-[12.5px] text-[#1E40AF]">
                    {saveNotice}
                  </p>
                ) : null}

                <div className="mt-5">
                  <h2 className="text-[15.5px] font-bold text-[#0F172A]">Liên hệ chủ trọ</h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#64748B]">
                    Thông tin liên hệ được bảo vệ để đảm bảo an toàn cho cả sinh viên và chủ trọ.
                  </p>

                  {!isAuthenticated ? (
                    <>
                      <div className="mt-4 flex items-start gap-2.5 rounded-[12px] bg-[#F8FAFC] p-3.5 text-[13px] text-[#475569]">
                        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#2457D6]" />
                        <span>
                          Vui lòng đăng nhập để mở khóa quyền xem thông tin liên hệ của chủ trọ.
                        </span>
                      </div>

                      <Link
                        to="/auth"
                        state={{ from: location }}
                        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#2457D6] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>Đăng nhập để xem liên hệ</span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={reveal}
                        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#2457D6] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
                      >
                        <PhoneCall className="h-4 w-4" />
                        <span>Xem thông tin liên hệ</span>
                      </button>

                      {contactNotice ? (
                        <p
                          role="status"
                          className="mt-3 rounded-[10px] bg-[#FEF3C7] px-3.5 py-2.5 text-[12.5px] text-[#92400E]"
                        >
                          {contactNotice}
                        </p>
                      ) : null}
                    </>
                  )}
                </div>
              </div>
            </aside>
          </div>

          {reviewModalOpen && canContribute && accessToken && <ReviewFormModal
            key={listing.id}
            open
            listingTitle={listing.title}
            onClose={() => setReviewModalOpen(false)}
            onSubmit={async (value) => {
              await listingsService.createReview(listing.id, accessToken, value)
              setReviewTick((previous) => previous + 1)
              setReviewModalOpen(false)
            }}
          />}

          {reportTarget && canContribute && accessToken && <ViolationReportModal
            key={`${reportTarget.type}:${reportTarget.id}`}
            open
            targetType={reportTarget.type}
            targetTitle={reportTarget.title}
            onClose={() => setReportTarget(null)}
            onSubmit={async (reason) => {
              await listingsService.reportViolation(accessToken, {
                targetType: reportTarget.type, targetId: reportTarget.id, reason,
              })
              setReportTarget(null)
              setReportedNotice(true)
            }}
          />}
        </>
      ) : null}
    </section>
  )
}
