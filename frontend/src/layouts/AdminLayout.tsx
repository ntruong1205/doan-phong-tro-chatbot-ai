import {
  BarChart3,
  Building2,
  ClipboardCheck,
  Flag,
  History,
  LayoutGrid,
  ShieldCheck,
  Star,
  UserRound,
  Users,
} from 'lucide-react'
import { useAdminPreview } from '../contexts/adminPreviewContextObject'
import { PortalLayout } from './PortalLayout'
import type { PortalNavGroup } from './PortalLayout'

const ADMIN_NAV_GROUPS: readonly PortalNavGroup[] = [
  {
    title: 'Điều hành',
    items: [
      { label: 'Tổng quan', segment: '', end: true, Icon: LayoutGrid },
      { label: 'Kiểm duyệt tin đăng', segment: '/moderation', end: false, Icon: ClipboardCheck },
    ],
  },
  {
    title: 'Quản lý',
    items: [
      { label: 'Quản lý tin đăng', segment: '/listings', end: false, Icon: Building2 },
      { label: 'Quản lý người dùng', segment: '/users', end: false, Icon: Users },
      { label: 'Báo cáo vi phạm', segment: '/reports', end: false, Icon: Flag },
      { label: 'Quản lý đánh giá', segment: '/reviews', end: false, Icon: Star },
    ],
  },
  {
    title: 'Hệ thống',
    items: [
      { label: 'Thống kê & Báo cáo', segment: '/analytics', end: false, Icon: BarChart3 },
      { label: 'Nhật ký quản trị', segment: '/audit-logs', end: false, Icon: History },
      { label: 'Hồ sơ cá nhân', segment: '/profile', end: false, Icon: UserRound },
    ],
  },
]

export function AdminLayout({
  basePath = '/admin',
  onExit,
}: {
  basePath?: string
  onExit?: () => void
}) {
  const preview = useAdminPreview()
  const isPreview = import.meta.env.DEV && basePath.startsWith('/dev/ui-preview') && preview !== null

  return (
    <PortalLayout
      portalTitle="Quản trị hệ thống"
      breadcrumbRootLabel="Quản trị"
      basePath={basePath}
      navGroups={ADMIN_NAV_GROUPS}
      onExit={onExit}
      showExploreNav={false}
      headerBadge="Cổng Quản trị"
      accountDisplayName={isPreview ? preview.profile.fullName : 'Quản trị viên Roomie'}
      accountSubtitle={isPreview ? `${preview.profile.email} · Dữ liệu minh họa` : 'Quản trị viên hệ thống'}
      compactSpacing
      topActions={
        <div className="hidden items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-[12.5px] font-semibold text-[#0F172A] md:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5 text-[#2457D6]" />
          <span>{isPreview ? preview.profile.roleLabel : 'Quản trị viên'}</span>
        </div>
      }
    />
  )
}
