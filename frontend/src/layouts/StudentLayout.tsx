import { Flag, Heart, LayoutGrid, MessageSquare, Star, UserRound } from 'lucide-react'
import { PortalLayout } from './PortalLayout'
import type { PortalNavItem } from './PortalLayout'

const STUDENT_NAV_ITEMS: readonly PortalNavItem[] = [
  { label: 'Tổng quan', segment: '', end: true, Icon: LayoutGrid },
  { label: 'Phòng đã lưu', segment: '/saved', end: false, Icon: Heart },
  { label: 'Liên hệ chủ trọ', segment: '/contacts', end: false, Icon: MessageSquare },
  { label: 'Đánh giá của tôi', segment: '/reviews', end: false, Icon: Star },
  { label: 'Báo cáo vi phạm', segment: '/reports', end: false, Icon: Flag },
  { label: 'Hồ sơ cá nhân', segment: '/profile', end: false, Icon: UserRound },
]

export function StudentLayout({
  basePath = '/student',
  onExit,
}: {
  basePath?: string
  onExit?: () => void
}) {
  return (
    <PortalLayout
      portalTitle="Tài khoản sinh viên"
      breadcrumbRootLabel="Sinh viên"
      basePath={basePath}
      navItems={STUDENT_NAV_ITEMS}
      onExit={onExit}
    />
  )
}
