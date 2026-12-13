import { useState } from 'react'
import { AlertCircle, ClipboardCheck, Pencil } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import {
  PortalContentCard,
  PortalPageHeader,
  PortalStatusBlock,
} from '../../components/student/PortalPrimitives'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'
import { ListingStatus } from '../../types/api'
import { resolvePortalBasePath } from '../../utils/portalPaths'

interface ModerationItem {
  id: string
  title: string
  version: number
  status: ListingStatus
  rejectionReason?: string
  decidedAt?: string
}

const STATUS_TABS: Array<{ id: 'all' | ListingStatus; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: ListingStatus.Draft, label: 'Bản nháp' },
  { id: ListingStatus.PendingReview, label: 'Chờ duyệt' },
  { id: ListingStatus.Approved, label: 'Đã duyệt' },
  { id: ListingStatus.Rejected, label: 'Bị từ chối' },
]

const STATUS_STYLE: Record<ListingStatus, { label: string; className: string }> = {
  draft: { label: 'Bản nháp', className: 'bg-[#F1F5F9] text-[#475569]' },
  pending_review: { label: 'Chờ duyệt', className: 'bg-[#FEF3C7] text-[#B45309]' },
  approved: { label: 'Đã duyệt', className: 'bg-[#CCFBF1] text-[#0F766E]' },
  rejected: { label: 'Bị từ chối', className: 'bg-[#FEE2E2] text-[#B91C1C]' },
}

export function LandlordModerationPage() {
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'landlord')

  const [loadState] = useState<PortalBlockState | 'ready'>('unavailable')
  const [items] = useState<ModerationItem[]>([])
  const [activeTab, setActiveTab] = useState<'all' | ListingStatus>('all')

  const filtered =
    activeTab === 'all' ? items : items.filter((item) => item.status === activeTab)

  const effectiveState: PortalBlockState | 'ready' =
    loadState === 'ready' && filtered.length === 0 ? 'empty' : loadState

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Theo dõi kiểm duyệt"
        description="Kiểm tra trạng thái xét duyệt từng phiên bản tin đăng và lý do cần chỉnh sửa nếu bị từ chối."
      />

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`h-9 rounded-full px-4 text-[13px] font-semibold transition-colors ${
                active
                  ? 'bg-[#2457D6] text-white'
                  : 'bg-white text-[#475569] shadow-[0_1px_4px_rgba(15,23,42,0.05)] hover:bg-[#EFF6FF] hover:text-[#2457D6]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {effectiveState === 'loading' ? (
        <div className="space-y-4">
          {[0, 1].map((s) => (
            <div key={s} className="h-28 animate-pulse rounded-[18px] bg-white" />
          ))}
        </div>
      ) : null}

      {effectiveState === 'ready' ? (
        <div className="space-y-4">
          {filtered.map((item) => {
            const badge = STATUS_STYLE[item.status]
            return (
              <PortalContentCard key={item.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${badge.className}`}>
                        {badge.label}
                      </span>
                      <span className="text-[12.5px] text-[#64748B]">Phiên bản v{item.version}</span>
                      {item.decidedAt ? (
                        <span className="text-[12.5px] text-[#64748B]">• {item.decidedAt}</span>
                      ) : null}
                    </div>
                    <h2 className="mt-2 text-[16.5px] font-bold text-[#0F172A]">{item.title}</h2>
                  </div>

                  <Link
                    to={`${basePath}/listings/${item.id}/edit`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[#EFF6FF] px-3.5 text-[13px] font-semibold text-[#2457D6] hover:bg-[#DBEAFE]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Chỉnh sửa tin</span>
                  </Link>
                </div>

                {item.status === ListingStatus.Rejected && item.rejectionReason ? (
                  <div className="mt-4 flex items-start gap-2.5 rounded-[12px] bg-[#FEE2E2]/70 px-4 py-3 text-[13.5px] text-[#B91C1C]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-bold">Lý do từ chối</p>
                      <p className="mt-0.5">{item.rejectionReason}</p>
                    </div>
                  </div>
                ) : null}
              </PortalContentCard>
            )
          })}
        </div>
      ) : null}

      {effectiveState === 'empty' ? (
        <PortalStatusBlock
          state="empty"
          title="Chưa có tin đăng ở trạng thái này"
          description="Hãy chọn trạng thái khác hoặc tạo tin đăng mới."
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Lịch sử kiểm duyệt đang được hoàn thiện"
          description="Trạng thái duyệt và lý do từ chối từng tin sẽ hiển thị tại đây khi hệ thống hỗ trợ."
        />
      ) : null}

      {effectiveState === 'error' ? (
        <PortalStatusBlock
          state="error"
          title="Chưa thể tải trạng thái kiểm duyệt"
          description="Vui lòng thử lại sau ít phút."
        />
      ) : null}

      <PortalContentCard
        title="Quy tắc kiểm duyệt"
        action={<ClipboardCheck className="h-4 w-4 text-[#2457D6]" aria-hidden="true" />}
      >
        <p className="text-[14px] leading-[1.6] text-[#64748B]">
          Tin mới hoặc tin đã duyệt khi thay đổi <strong>giá thuê</strong>, <strong>địa chỉ</strong>,{' '}
          <strong>hình ảnh</strong> hoặc <strong>thông tin liên hệ</strong> sẽ chuyển sang trạng thái{' '}
          <strong>Chờ duyệt</strong> trước khi hiển thị công khai.
        </p>
      </PortalContentCard>
    </div>
  )
}
