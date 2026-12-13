import { Building2, ClipboardCheck, LayoutGrid, PlusCircle, UserRound } from 'lucide-react'
import { PortalLayout } from './PortalLayout'
import type { PortalNavItem } from './PortalLayout'

const LANDLORD_NAV_ITEMS: readonly PortalNavItem[] = [
  { label: 'Tổng quan', segment: '', end: true, Icon: LayoutGrid },
  { label: 'Quản lý tin đăng', segment: '/listings', end: true, Icon: Building2 },
  { label: 'Đăng tin mới', segment: '/listings/new', end: false, Icon: PlusCircle },
  { label: 'Theo dõi kiểm duyệt', segment: '/moderation', end: false, Icon: ClipboardCheck },
  { label: 'Hồ sơ cá nhân', segment: '/profile', end: false, Icon: UserRound },
]

export function LandlordLayout({
  basePath = '/landlord',
  onExit,
}: {
  basePath?: string
  onExit?: () => void
}) {
  return (
    <PortalLayout
      portalTitle="Tài khoản chủ trọ"
      breadcrumbRootLabel="Chủ trọ"
      basePath={basePath}
      navItems={LANDLORD_NAV_ITEMS}
      onExit={onExit}
    />
  )
}
