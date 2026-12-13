import { useState } from 'react'
import { AlertCircle, Flag, X } from 'lucide-react'
import { ConfirmDialog } from '../common/ConfirmDialog'

interface ViolationReportModalProps {
  open: boolean
  targetType: 'listing' | 'review'
  targetTitle: string
  onClose: () => void
  onSubmit?: (reason: string) => Promise<void>
}

const REPORT_REASONS = [
  'Thông tin phòng sai sự thật',
  'Giá thuê hoặc chi phí không đúng thực tế',
  'Phòng đã cho thuê nhưng vẫn hiển thị',
  'Có dấu hiệu lừa đảo hoặc yêu cầu đặt cọc bất thường',
  'Nội dung hoặc hình ảnh không phù hợp',
] as const

export function ViolationReportModal({
  open,
  targetType,
  targetTitle,
  onClose,
  onSubmit,
}: ViolationReportModalProps) {
  const [reason, setReason] = useState<string>('')
  const [details, setDetails] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [unavailableNotice, setUnavailableNotice] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (!open) return null

  const handlePrepareSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setUnavailableNotice(false)

    if (!reason) {
      setFieldError('Vui lòng chọn lý do báo cáo vi phạm.')
      return
    }
    if (details.trim().length < 10) {
      setFieldError('Vui lòng mô tả chi tiết vấn đề tối thiểu 10 ký tự.')
      return
    }

    setFieldError(null)
    setConfirmOpen(true)
  }

  const handleConfirmSubmit = async () => {
    setConfirmOpen(false)
    if (!onSubmit) {
      setUnavailableNotice(true)
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(`${reason} · ${details.trim()}`)
      setReason('')
      setDetails('')
    } catch (error) {
      setFieldError(error instanceof Error ? error.message : 'Chưa thể gửi báo cáo.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
      >
        <div className="max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-[20px] bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-[#B91C1C]">
                <Flag className="h-4 w-4" />
              </span>
              <div>
                <h2 id="report-modal-title" className="text-[18px] font-bold text-[#0F172A]">
                  {targetType === 'listing' ? 'Báo cáo tin đăng vi phạm' : 'Báo cáo đánh giá vi phạm'}
                </h2>
                <p className="line-clamp-1 text-[13px] text-[#64748B]">{targetTitle}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ báo cáo"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handlePrepareSubmit} className="mt-5 space-y-4">
            <div>
              <span className="block text-[13px] font-semibold text-[#0F172A]">Lý do báo cáo</span>
              <div className="mt-2 space-y-2">
                {REPORT_REASONS.map((item) => {
                  const selected = reason === item
                  return (
                    <label
                      key={item}
                      className={`flex cursor-pointer items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-[13.5px] transition-colors ${
                        selected
                          ? 'bg-[#EFF6FF] font-semibold text-[#2457D6] ring-1 ring-[#2457D6]'
                          : 'bg-[#F8FAFC] text-[#334155] hover:bg-[#F1F5F9]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="report-reason"
                        value={item}
                        checked={selected}
                        onChange={() => {
                          setReason(item)
                          if (fieldError) setFieldError(null)
                        }}
                        className="h-4 w-4 accent-[#2457D6]"
                      />
                      <span>{item}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            <div>
              <label htmlFor="report-details" className="block text-[13px] font-semibold text-[#0F172A]">
                Mô tả chi tiết
              </label>
              <textarea
                id="report-details"
                rows={3}
                value={details}
                maxLength={1900}
                onChange={(event) => {
                  setDetails(event.target.value)
                  if (fieldError) setFieldError(null)
                }}
                placeholder="Mô tả thông tin sai lệch hoặc dấu hiệu bất thường mà bạn ghi nhận..."
                className="mt-1.5 w-full rounded-[12px] bg-[#F8FAFC] p-3.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/30"
              />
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
                Chức năng tiếp nhận báo cáo vi phạm hiện chưa khả dụng. Báo cáo của bạn chưa được gửi đi.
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
                className="inline-flex h-10 items-center rounded-[10px] bg-[#B91C1C] px-5 text-[13.5px] font-semibold text-white hover:bg-[#991B1B]"
              >
                Gửi báo cáo
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Xác nhận gửi báo cáo vi phạm?"
        description="Báo cáo của bạn sẽ được chuyển tới bộ phận quản trị để xem xét nội dung bị báo cáo."
        confirmLabel="Xác nhận gửi"
        tone="danger"
        onConfirm={handleConfirmSubmit}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
