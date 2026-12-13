import { useState } from 'react'
import { AlertCircle, Star, X } from 'lucide-react'

interface ReviewFormModalProps {
  open: boolean
  listingTitle: string
  mode?: 'create' | 'edit'
  initialRating?: number
  initialComment?: string
  onClose: () => void
  onSubmit?: (input: { rating: number; comment: string }) => Promise<void>
}

export function ReviewFormModal({
  open,
  listingTitle,
  mode = 'create',
  initialRating = 0,
  initialComment = '',
  onClose,
  onSubmit,
}: ReviewFormModalProps) {
  const [rating, setRating] = useState(initialRating)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState(initialComment)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [unavailableNotice, setUnavailableNotice] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (!open) return null

  const activeStar = hoveredRating || rating

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setUnavailableNotice(false)

    if (rating < 1 || rating > 5) {
      setFieldError('Vui lòng chọn số sao từ 1 đến 5.')
      return
    }
    const trimmed = comment.trim()
    if (!trimmed) {
      setFieldError('Vui lòng nhập nhận xét.')
      return
    }
    if (trimmed.length > 2000) {
      setFieldError('Nội dung nhận xét tối đa 2000 ký tự.')
      return
    }

    setFieldError(null)
    if (!onSubmit) {
      setUnavailableNotice(true)
      return
    }
    setSubmitting(true)
    try {
      await onSubmit({ rating, comment: trimmed })
      setRating(initialRating)
      setComment(initialComment)
    } catch (error) {
      setFieldError(error instanceof Error ? error.message : 'Chưa thể gửi đánh giá.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="w-full max-w-[480px] rounded-[20px] bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="review-modal-title" className="text-[18px] font-bold text-[#0F172A]">
              {mode === 'edit' ? 'Chỉnh sửa đánh giá phòng' : 'Đánh giá phòng trọ'}
            </h2>
            <p className="mt-1 line-clamp-1 text-[13px] text-[#64748B]">{listingTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ đánh giá"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <span className="block text-[13px] font-semibold text-[#0F172A]">
              Mức độ hài lòng (1–5 sao)
            </span>
            <div className="mt-2 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const filled = starValue <= activeStar
                return (
                  <button
                    key={starValue}
                    type="button"
                    onMouseEnter={() => setHoveredRating(starValue)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => {
                      setRating(starValue)
                      setFieldError(null)
                    }}
                    aria-label={`Chọn ${starValue} sao`}
                    className="rounded-lg p-1.5 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-7 w-7 ${
                        filled ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#CBD5E1]'
                      }`}
                    />
                  </button>
                )
              })}
              {rating > 0 ? (
                <span className="ml-2 text-[13px] font-semibold text-[#0F172A]">{rating}/5 sao</span>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="review-comment" className="block text-[13px] font-semibold text-[#0F172A]">
              Nhận xét của bạn
            </label>
            <textarea
              id="review-comment"
              rows={4}
              value={comment}
              onChange={(event) => {
                setComment(event.target.value)
                if (fieldError) setFieldError(null)
              }}
              placeholder="Chia sẻ trải nghiệm thực tế về không gian, ánh sáng, an ninh và chi phí..."
              className="mt-1.5 w-full rounded-[12px] bg-[#F8FAFC] p-3.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/30"
            />
            <p className="mt-1.5 text-[12px] text-[#64748B]">
              Mỗi tài khoản chỉ được tạo một đánh giá cho mỗi phòng.
            </p>
          </div>

          {fieldError ? (
            <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#B91C1C]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{fieldError}</span>
            </p>
          ) : null}

          {unavailableNotice ? (
            <div
              role="status"
              className="rounded-[12px] bg-[#FEF3C7] px-4 py-3 text-[13px] text-[#92400E]"
            >
              Chức năng gửi đánh giá hiện chưa khả dụng. Đánh giá của bạn chưa được lưu lên hệ thống.
            </div>
          ) : null}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center rounded-[10px] bg-[#F1F5F9] px-4 text-[13.5px] font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              {mode === 'edit' ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
