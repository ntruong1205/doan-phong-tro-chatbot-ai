import { Building2, Clock, Eye, Plus, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { PortalContentCard, PortalPageHeader } from '../../components/student/PortalPrimitives'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const MODERATION_GUIDE = [
  'Nhập đầy đủ tiêu đề, mô tả, giá thuê, diện tích, địa chỉ và liên hệ.',
  'Gắn ghim vị trí trên bản đồ để tin đăng đủ điều kiện xét duyệt.',
  'Tin mới hoặc thay đổi trường quan trọng sẽ chuyển sang Chờ duyệt.',
]

export function LandlordOverviewPage() {
  const location = useLocation()
  const basePath = resolvePortalBasePath(location.pathname, 'landlord')

  const stats = [
    { label: 'Tổng tin đăng', value: '—', Icon: Building2, tone: 'bg-[#EFF6FF] text-[#2457D6]' },
    { label: 'Đang hiển thị', value: '—', Icon: Eye, tone: 'bg-[#CCFBF1] text-[#0F766E]' },
    { label: 'Chờ duyệt', value: '—', Icon: Clock, tone: 'bg-[#FEF3C7] text-[#B45309]' },
    { label: 'Bị từ chối', value: '—', Icon: ShieldAlert, tone: 'bg-[#FEE2E2] text-[#B91C1C]' },
  ] as const

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Tổng quan chủ trọ"
        description="Theo dõi tình trạng tin đăng, tiến trình kiểm duyệt và cập nhật phòng trống của bạn."
        actions={
          <Link
            to={`${basePath}/listings/new`}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[#2457D6] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
          >
            <Plus className="h-4 w-4" />
            <span>Đăng tin mới</span>
          </Link>
        }
      />

      {/* 4 Stat Cards */}
      <section aria-label="Thống kê tin đăng">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {stats.map(({ label, value, Icon, tone }) => (
            <div
              key={label}
              className="flex h-full flex-col justify-between rounded-[18px] border border-[#E2E8F0]/75 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.5px] font-semibold text-[#64748B]">{label}</span>
                <span
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${tone}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4">
                <p className="text-[28px] font-extrabold leading-none tracking-[-0.02em] text-[#0F172A]">
                  {value}
                </p>
                <p className="mt-2 text-[12.5px] text-[#94A3B8]">Chưa có dữ liệu</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 65:35 Recent Listings & Posting Guide */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[65fr_35fr] lg:items-stretch">
        <PortalContentCard
          title="Tin đăng gần đây"
          className="flex h-full flex-col justify-between"
        >
          <div className="flex items-start gap-3.5 rounded-[14px] bg-[#F8FAFC] p-4">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
              <Clock className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[14.5px] font-semibold leading-[1.4] text-[#0F172A]">
                Danh sách tin gần đây đang được hoàn thiện
              </p>
              <p className="mt-1 text-[14px] leading-[1.6] text-[#64748B]">
                Các tin đăng mới nhất và trạng thái duyệt của bạn sẽ hiển thị tại đây khi hệ thống hỗ trợ.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <Link
              to={`${basePath}/listings`}
              className="inline-flex h-10 items-center rounded-[10px] bg-[#EFF6FF] px-4 text-[13.5px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
            >
              Đi tới Quản lý tin đăng
            </Link>
          </div>
        </PortalContentCard>

        <PortalContentCard
          title="Quy trình đăng tin"
          className="flex h-full flex-col justify-between"
        >
          <ol className="space-y-3">
            {MODERATION_GUIDE.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-3 text-[14px] leading-[1.6] text-[#475569]"
              >
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[12px] font-bold text-[#2457D6]">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex items-center gap-2 text-[13px] font-medium text-[#64748B]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#2457D6]" />
            <span>Mọi tin đăng đều qua kiểm duyệt độc lập trước khi công khai.</span>
          </div>
        </PortalContentCard>
      </div>
    </div>
  )
}
