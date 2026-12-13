import { useState } from 'react'
import { ArrowUpRight, Lock, MapPin, PhoneCall, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  PortalContentCard,
  PortalPageHeader,
  PortalStatusBlock,
} from '../../components/student/PortalPrimitives'
import type { PortalBlockState } from '../../components/student/PortalPrimitives'

interface ContactRecord {
  id: string
  listingId: string
  listingTitle: string
  areaName: string
  createdAt: string
  statusLabel: string
}

export function StudentContactsPage() {
  const [loadState] = useState<PortalBlockState | 'ready'>('unavailable')
  const [records] = useState<ContactRecord[]>([])

  const effectiveState: PortalBlockState | 'ready' =
    loadState === 'ready' && records.length === 0 ? 'empty' : loadState

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Liên hệ chủ trọ"
        description="Theo dõi các lần bạn đã mở thông tin hoặc gửi yêu cầu liên hệ với chủ trọ."
      />

      {effectiveState === 'loading' ? (
        <div className="space-y-3" aria-label="Đang tải lịch sử liên hệ">
          {[0, 1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="rounded-[16px] border border-[#E2E8F0]/75 bg-white p-5"
            >
              <div className="h-4 w-1/3 animate-pulse rounded bg-[#E2E8F0]" />
              <div className="mt-2.5 h-5 w-2/3 animate-pulse rounded bg-[#E2E8F0]" />
            </div>
          ))}
        </div>
      ) : null}

      {effectiveState === 'ready' ? (
        <PortalContentCard title="Danh sách đã liên hệ">
          <div className="divide-y divide-[#F1F5F9]">
            {records.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#2457D6]" />
                      {item.areaName}
                    </span>
                    <span>•</span>
                    <span>{item.createdAt}</span>
                  </div>
                  <h3 className="mt-1 truncate text-[15.5px] font-bold text-[#0F172A]">
                    {item.listingTitle}
                  </h3>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-[12px] font-semibold text-[#2457D6]">
                    {item.statusLabel}
                  </span>
                  <Link
                    to={`/listings/${item.listingId}`}
                    className="inline-flex h-9 items-center gap-1 rounded-[9px] bg-[#F8FAFC] px-3 text-[13px] font-semibold text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#2457D6]"
                  >
                    <span>Xem phòng</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </PortalContentCard>
      ) : null}

      {effectiveState === 'empty' ? (
        <PortalStatusBlock
          state="empty"
          title="Chưa có lượt liên hệ nào"
          description="Khi bạn mở thông tin liên hệ trên trang chi tiết phòng, lịch sử sẽ hiển thị tại đây."
          action={
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              <Search className="h-4 w-4" />
              <span>Tìm phòng</span>
            </Link>
          }
        />
      ) : null}

      {effectiveState === 'unavailable' ? (
        <PortalStatusBlock
          state="unavailable"
          title="Lịch sử liên hệ đang được hoàn thiện"
          description="Khi chức năng kết nối chủ trọ hoàn tất, bạn có thể xem lại các phòng đã liên hệ tại đây."
          action={
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              <Search className="h-4 w-4" />
              <span>Tìm phòng</span>
            </Link>
          }
        />
      ) : null}

      {effectiveState === 'error' ? (
        <PortalStatusBlock
          state="error"
          title="Chưa thể tải lịch sử liên hệ"
          description="Vui lòng thử lại sau ít phút."
        />
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <PortalContentCard className="h-full">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#EFF6FF] text-[#2457D6]">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-[16px] font-bold leading-[1.35] text-[#0F172A]">
                Bảo vệ thông tin liên hệ
              </h3>
              <p className="mt-1.5 text-[14px] leading-[1.6] text-[#64748B]">
                Số điện thoại chủ trọ không hiển thị công khai cho khách chưa đăng nhập.
              </p>
            </div>
          </div>
        </PortalContentCard>

        <PortalContentCard className="h-full">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#EFF6FF] text-[#2457D6]">
              <PhoneCall className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-[16px] font-bold leading-[1.35] text-[#0F172A]">
                Kết nối minh bạch
              </h3>
              <p className="mt-1.5 text-[14px] leading-[1.6] text-[#64748B]">
                Trao đổi rõ ràng về tiền cọc, điện nước và chỉ đặt cọc sau khi đã xem phòng trực tiếp.
              </p>
            </div>
          </div>
        </PortalContentCard>
      </div>
    </div>
  )
}
