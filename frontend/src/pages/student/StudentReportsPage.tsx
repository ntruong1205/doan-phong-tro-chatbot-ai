import { useState } from 'react'
import { Flag, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  PortalContentCard,
  PortalPageHeader,
  PortalStatusBlock,
} from '../../components/student/PortalPrimitives'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'

type ReportStatus = 'new' | 'processing' | 'resolved'

interface StudentReportRecord {
  id: string
  targetTitle: string
  reason: string
  description: string
  createdAt: string
  status: ReportStatus
}

const STATUS_BADGE_MAP: Record<ReportStatus, { label: string; className: string }> = {
  new: { label: 'Mới', className: 'bg-[#EFF6FF] text-[#2457D6]' },
  processing: { label: 'Đang xử lý', className: 'bg-[#FEF3C7] text-[#B45309]' },
  resolved: { label: 'Đã xử lý', className: 'bg-[#CCFBF1] text-[#0F766E]' },
}

const REPORT_STATUS_LEGEND = [
  { label: 'Mới', tone: 'bg-[#EFF6FF] text-[#2457D6]', desc: 'Báo cáo vừa được ghi nhận.' },
  { label: 'Đang xử lý', tone: 'bg-[#FEF3C7] text-[#B45309]', desc: 'Đội ngũ kiểm duyệt đang xác minh.' },
  { label: 'Đã xử lý', tone: 'bg-[#CCFBF1] text-[#0F766E]', desc: 'Đã hoàn tất kiểm tra nội dung.' },
] as const

export function StudentReportsPage() {
  const [loadState] = useState<PortalBlockState | 'ready'>('unavailable')
  const [reports] = useState<StudentReportRecord[]>([])

  const effectiveState: PortalBlockState | 'ready' =
    loadState === 'ready' && reports.length === 0 ? 'empty' : loadState

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Báo cáo vi phạm"
        description="Theo dõi các phản ánh về tin đăng hoặc đánh giá có dấu hiệu sai sự thật mà bạn đã gửi."
      />

      {effectiveState === 'loading' ? (
        <div className="space-y-4" aria-label="Đang tải báo cáo vi phạm">
          {[0, 1].map((skeleton) => (
            <div
              key={skeleton}
              className="rounded-[18px] border border-[#E2E8F0]/75 bg-white p-6"
            >
              <div className="h-4 w-1/4 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="mt-3 h-5 w-3/4 animate-pulse rounded bg-[#E2E8F0]" />
            </div>
          ))}
        </div>
      ) : null}

      {effectiveState === 'ready' ? (
        <PortalContentCard title="Danh sách báo cáo đã gửi">
          <div className="divide-y divide-[#F1F5F9]">
            {reports.map((report) => {
              const badge = STATUS_BADGE_MAP[report.status]
              return (
                <div key={report.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[15.5px] font-bold text-[#0F172A]">{report.targetTitle}</h3>
                    <span className={`rounded-full px-3 py-0.5 text-[12px] font-bold ${badge.className}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] font-semibold text-[#475569]">{report.reason}</p>
                  <p className="mt-1.5 text-[14px] text-[#64748B]">{report.description}</p>
                  <p className="mt-2 text-[12px] text-[#94A3B8]">Gửi ngày {report.createdAt}</p>
                </div>
              )
            })}
          </div>
        </PortalContentCard>
      ) : null}

      {effectiveState === 'empty' ? (
        <PortalStatusBlock
          state="empty"
          title="Bạn chưa gửi báo cáo nào"
          description="Nếu phát hiện tin đăng sai giá hoặc có dấu hiệu bất thường, hãy chọn Báo cáo vi phạm ngay trên trang chi tiết phòng."
          action={
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              <Search className="h-4 w-4" />
              <span>Khám phá phòng</span>
            </Link>
          }
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Chức năng theo dõi báo cáo đang được hoàn thiện"
          description="Khi tính năng tiếp nhận phản ánh sẵn sàng, toàn bộ trạng thái xử lý báo cáo của bạn sẽ hiển thị tại đây."
          action={
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              <Search className="h-4 w-4" />
              <span>Khám phá phòng</span>
            </Link>
          }
        />
      ) : null}

      {effectiveState === 'error' ? (
        <PortalStatusBlock
          state="error"
          title="Chưa thể tải danh sách báo cáo"
          description="Vui lòng thử lại sau ít phút."
        />
      ) : null}

      <PortalContentCard
        title="Ý nghĩa các trạng thái"
        action={<Flag className="h-4 w-4 text-[#2457D6]" aria-hidden="true" />}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {REPORT_STATUS_LEGEND.map((item) => (
            <div key={item.label} className="rounded-[12px] bg-[#F8FAFC] p-4">
              <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${item.tone}`}>
                {item.label}
              </span>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#64748B]">{item.desc}</p>
            </div>
          ))}
        </div>
      </PortalContentCard>
    </div>
  )
}
