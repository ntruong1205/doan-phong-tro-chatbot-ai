import { AlertTriangle, X } from 'lucide-react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'primary' | 'danger'
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  tone = 'primary',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-[420px] rounded-[18px] bg-white p-6 shadow-[0_20px_50px_rgba(15,23,42,0.2)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                tone === 'danger'
                  ? 'bg-[#FEE2E2] text-[#B91C1C]'
                  : 'bg-[#EFF6FF] text-[#2457D6]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h2 id="confirm-dialog-title" className="text-[17px] font-bold text-[#0F172A]">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng hộp thoại"
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-[14px] leading-relaxed text-[#475569]">{description}</p>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center rounded-[10px] bg-[#F1F5F9] px-4 text-[13.5px] font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex h-10 items-center rounded-[10px] px-4 text-[13.5px] font-semibold text-white ${
              tone === 'danger'
                ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
                : 'bg-[#2457D6] hover:bg-[#1D46B3]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
