import {
  ArrowUpRight,
  Compass,
  Heart,
  Map as MapIcon,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { PortalContentCard, PortalPageHeader } from '../../components/student/PortalPrimitives'
import { usePortalRows } from '../../hooks/usePortalRows'
import { useAuth } from '../../hooks/useAuth'
import { resolvePortalBasePath } from '../../utils/portalPaths'

const GUIDE_STEPS = [
  'Lọc phòng theo khu vực và khoảng giá để thu hẹp lựa chọn phù hợp.',
  'Kiểm tra diện tích, tiện ích và vị trí trên bản đồ trước khi hẹn xem.',
  'Trao đổi trực tiếp với chủ trọ và chỉ đặt cọc sau khi đã xem phòng thực tế.',
]

export function StudentOverviewPage() {
  const favorites = usePortalRows<{title: string}>('/favorites')
  const contacts = usePortalRows<{listingId: string}>('/contacts/mine')
  const { email } = useAuth()
  const location = useLocation()
  const savedPath = `${resolvePortalBasePath(location.pathname, 'student')}/saved`

  const shortcuts = [
    {
      title: 'Tìm phòng phù hợp',
      description: 'Lọc theo khu vực, mức giá và xem chi tiết từng căn phòng.',
      to: '/rooms',
      Icon: Search,
    },
    {
      title: 'Phòng đã lưu',
      description: 'Xem lại những phòng trọ bạn đã đánh dấu quan tâm.',
      to: savedPath,
      Icon: Heart,
    },
    {
      title: 'Khám phá bản đồ',
      description: 'Quan sát vị trí phòng trọ quanh trường học trên bản đồ.',
      to: '/map',
      Icon: MapIcon,
    },
  ] as const

  return (
    <div className="space-y-6">
      {/* Compact Welcome Header aligned flush with Sidebar top */}
      <PortalPageHeader
        title="Chào mừng bạn quay lại Roomie"
        description="Quản lý phòng đã lưu, theo dõi liên hệ chủ trọ và tiếp tục hành trình tìm nơi ở phù hợp."
        actions={
          email ? (
            <div className="rounded-[12px] bg-[#F8FAFC] px-4 py-2.5 text-[13.5px]">
              <p className="text-[11.5px] font-medium text-[#64748B]">Tài khoản hiện tại</p>
              <p className="mt-0.5 font-semibold text-[#0F172A]">{email}</p>
            </div>
          ) : undefined
        }
      />

      {/* Uniform 3-column Shortcuts (equal height, width, padding & internal rhythm) */}
      <section aria-label="Truy cập nhanh">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {shortcuts.map(({ title, description, to, Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex h-full flex-col rounded-[18px] border border-[#E2E8F0]/75 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DBEAFE] hover:shadow-[0_10px_26px_rgba(15,23,42,0.06)]"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#EFF6FF] text-[#2457D6] transition-colors group-hover:bg-[#2457D6] group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>

              <h2 className="mt-4 text-[17px] font-bold tracking-[-0.01em] leading-[1.35] text-[#0F172A]">
                {title}
              </h2>

              <p className="mt-1.5 flex-1 text-[14px] leading-[1.6] text-[#64748B]">
                {description}
              </p>

              <span className="mt-5 inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#2457D6]">
                <span>Truy cập</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Balanced 50:50 Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
        <PortalContentCard
          title="Hoạt động gần đây"
          className="flex h-full flex-col justify-between"
        >
          <div className="flex items-start gap-3 rounded-[12px] bg-[#F8FAFC] p-4">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
              <Compass className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[14.5px] font-semibold leading-[1.4] text-[#0F172A]">
                {favorites.rows[0]?.title ?? 'Hoạt động của bạn'}
              </p>
              <p className="mt-1 text-[14px] leading-[1.6] text-[#64748B]">
                {favorites.loadState === 'ready' && contacts.loadState === 'ready' ? `${favorites.rows.length} phòng đã lưu · ${contacts.rows.length} lượt xem liên hệ` : 'Chưa có số liệu'}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <Link
              to="/rooms"
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
            >
              <Search className="h-4 w-4" />
              <span>Bắt đầu tìm phòng</span>
            </Link>
          </div>
        </PortalContentCard>

        <PortalContentCard
          title="Hướng dẫn cho sinh viên mới"
          className="flex h-full flex-col justify-between"
        >
          <ol className="space-y-3">
            {GUIDE_STEPS.map((step, index) => (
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
            <span>Tin đăng trên Roomie đều qua bước kiểm duyệt trước khi hiển thị.</span>
          </div>
        </PortalContentCard>
      </div>
    </div>
  )
}
