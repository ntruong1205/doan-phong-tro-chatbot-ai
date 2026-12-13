import { useState } from 'react'
import { AlertCircle, X } from 'lucide-react'
import { ConfirmDialog } from '../common/ConfirmDialog'

interface ReasonActionModalProps {
  open: boolean
  title: string
  targetLabel: string
  reasonLabel?: string
  reasonPlaceholder?: string
  confirmTitle: string
  confirmDescription: string
  submitLabel?: string
  tone?: 'primary' | 'danger'
  unavailableMessage?: string
  onSubmit?: (reason: string) => Promise<void> | void
  onClose: () => void
}

export function ReasonActionModal({
  open,
  title,
  targetLabel,
  reasonLabel = 'Lý do xử lý',
  reasonPlaceholder = 'Nhập lý do cụ thể (bắt buộc)...',
  confirmTitle,
  confirmDescription,
  submitLabel = 'Xác nhận',
  tone = 'danger',
  unavailableMessage,
  onSubmit,
  onClose,
}: ReasonActionModalProps) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [unavailableShown, setUnavailableShown] = useState(false)

  if (!open) return null

  const handlePrepare = (event: React.FormEvent) => {
    event.preventDefault()
    setUnavailableShown(false)
    if (!reason.trim()) {
      setError('Vui lòng nhập lý do trước khi tiếp tục.')
      return
    }
    setError(null)
    setConfirmOpen(true)
  }

  const handleConfirm = async () => {
    setConfirmOpen(false)
    if (onSubmit) {
      setSubmitting(true)
      try {
        await onSubmit(reason.trim())
        setReason('')
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Chưa thể cập nhật. Vui lòng thử lại.')
      } finally {
        setSubmitting(false)
      }
      return
    }
    setUnavailableShown(true)
  }

  const handleClose = () => {
    setReason('')
    setError(null)
    setUnavailableShown(false)
    onClose()
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reason-modal-title"
      >
        <div className="w-full max-w-[460px] rounded-[20px] bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="reason-modal-title" className="text-[18px] font-bold text-[#0F172A]">
                {title}
              </h2>
              <p className="mt-1 line-clamp-1 text-[13px] text-[#64748B]">{targetLabel}</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handlePrepare} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-action-reason" className="block text-[13px] font-semibold text-[#0F172A]">
                {reasonLabel} <span className="text-[#B91C1C]">*</span>
              </label>
              <textarea
                id="admin-action-reason"
                rows={4}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value)
                  if (error) setError(null)
                }}
                placeholder={reasonPlaceholder}
                className="mt-1.5 w-full rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-[14px] text-[#0F172A] focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/20"
              />
            </div>

            {error ? (
              <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#B91C1C]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </p>
            ) : null}

            {unavailableShown && unavailableMessage ? (
              <div role="status" className="rounded-[12px] bg-[#FEF3C7] px-4 py-3 text-[13px] text-[#92400E]">
                {unavailableMessage}
              </div>
            ) : null}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex h-10 items-center rounded-[10px] bg-[#F1F5F9] px-4 text-[13.5px] font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`inline-flex h-10 items-center rounded-[10px] px-5 text-[13.5px] font-semibold text-white ${
                  tone === 'danger'
                    ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
                    : 'bg-[#2457D6] hover:bg-[#1D46B3]'
                }`}
              >
                {submitLabel}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={confirmTitle}
        description={confirmDescription}
        confirmLabel={submitLabel}
        tone={tone}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}
