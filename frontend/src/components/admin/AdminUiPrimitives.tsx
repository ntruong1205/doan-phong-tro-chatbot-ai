import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'

export const ADMIN_INPUT_CLASS =
  'h-10 w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[13.5px] text-[#0F172A] transition-colors focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/15'

export const ADMIN_SELECT_CLASS =
  'h-10 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13.5px] font-medium text-[#0F172A] transition-colors focus:border-[#2457D6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2457D6]/15 disabled:opacity-55'

export function AdminPreviewBanner({
  show,
  notice,
}: {
  show: boolean
  notice?: string | null
}) {
  if (!import.meta.env.DEV || !show) return null

  return (
    <div
      role="status"
      className="flex flex-col gap-1.5 rounded-[14px] border border-[#BFDBFE] bg-[#EFF6FF]/90 px-4 py-2.5 text-[13px] text-[#1E3A8A] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#2457D6] px-2.5 py-0.5 text-[11px] font-bold text-white">
          <Sparkles className="h-3 w-3" />
          <span>Dữ liệu minh họa</span>
        </span>
        <span className="font-medium">
          Đang hiển thị dữ liệu mẫu trong Dev UI Preview. Thao tác chỉ cập nhật tạm thời trên giao diện.
        </span>
      </div>
      {notice ? (
        <span className="shrink-0 font-semibold text-[#0F766E]">{notice}</span>
      ) : null}
    </div>
  )
}

export function AdminPagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: {
  page: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (nextPage: number) => void
}) {
  if (totalItems === 0) return null
  const start = (page - 1) * pageSize + 1
  const end = Math.min(totalItems, page * pageSize)

  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-[#F1F5F9] pt-4 text-[13px] sm:flex-row sm:items-center sm:justify-between">
      <span className="text-[#64748B]">
        Hiển thị <strong className="font-semibold text-[#0F172A]">{start}–{end}</strong> trong tổng số{' '}
        <strong className="font-semibold text-[#0F172A]">{totalItems}</strong> mục
      </span>

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="inline-flex h-9 items-center gap-1 rounded-[9px] border border-[#E2E8F0] bg-white px-3 font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Trước</span>
          </button>

          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => {
            const active = pageNum === page
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-9 min-w-[36px] items-center justify-center rounded-[9px] px-2.5 font-semibold transition-colors ${
                  active
                    ? 'bg-[#2457D6] text-white'
                    : 'border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                {pageNum}
              </button>
            )
          })}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="inline-flex h-9 items-center gap-1 rounded-[9px] border border-[#E2E8F0] bg-white px-3 font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Sau</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
