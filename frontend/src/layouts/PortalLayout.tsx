import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ChevronRight, Home, LogOut, Map as MapIcon, Menu, Search, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { RoomieLogo } from '../components/common/RoomieLogo'
import { useAuth } from '../hooks/useAuth'
import { useLenisAos } from '../hooks/useLenisAos'

export interface PortalNavItem {
  label: string
  segment: string
  end?: boolean
  Icon: LucideIcon
}

export interface PortalNavGroup {
  title?: string
  items: readonly PortalNavItem[]
}

interface PortalLayoutProps {
  portalTitle: string
  breadcrumbRootLabel: string
  basePath: string
  navItems?: readonly PortalNavItem[]
  navGroups?: readonly PortalNavGroup[]
  onExit?: () => void
  topActions?: React.ReactNode
  showExploreNav?: boolean
  headerBadge?: string
  accountDisplayName?: string
  accountSubtitle?: string
  compactSpacing?: boolean
}

export function PortalLayout({
  portalTitle,
  breadcrumbRootLabel,
  basePath,
  navItems,
  navGroups,
  onExit,
  topActions,
  showExploreNav = true,
  headerBadge,
  accountDisplayName = 'Thành viên Roomie',
  accountSubtitle,
  compactSpacing = false,
}: PortalLayoutProps) {
  useLenisAos()
  const { email, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const resolvedGroups = (
    navGroups ?? [{ items: navItems ?? [] }]
  ).map((group) => ({
    title: group.title,
    items: group.items.map((item) => ({
      ...item,
      to: `${basePath}${item.segment}`,
    })),
  }))

  const flatResolved = resolvedGroups.flatMap((group) => group.items)

  const currentNav =
    flatResolved.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
    ) ?? flatResolved[0]

  const currentBreadcrumbLabel = location.pathname.endsWith('/edit')
    ? 'Chỉnh sửa tin đăng'
    : currentNav?.label ?? portalTitle

  const handleLogout = () => {
    setMobileMenuOpen(false)
    if (onExit) {
      onExit()
      return
    }
    logout()
    navigate('/')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-[14px] leading-5 outline-none transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2457D6] focus-visible:ring-offset-1 ${
      isActive
        ? 'bg-[#EFF6FF] font-semibold text-[#2457D6]'
        : 'font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
    }`

  const renderNavGroups = (onItemClick?: () => void) => (
    <div className="space-y-4">
      {resolvedGroups.map((group, groupIndex) => (
        <div
          key={group.title ?? groupIndex}
          className={groupIndex > 0 ? 'border-t border-[#F1F5F9] pt-3' : ''}
        >
          {group.title ? (
            <p className="mb-1.5 px-3.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#94A3B8]">
              {group.title}
            </p>
          ) : null}
          <div className="space-y-1">
            {group.items.map(({ label, to, end, Icon }) => (
              <NavLink key={to} to={to} end={end} onClick={onItemClick} className={navLinkClass}>
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0]/80 bg-white/90 backdrop-blur-md">
        <div
          className={`roomie-container-wide flex items-center justify-between gap-4 ${
            compactSpacing ? 'h-[68px]' : 'h-[74px]'
          }`}
        >
          <div className="flex items-center gap-5">
            <RoomieLogo />
            {headerBadge ? (
              <span className="hidden rounded-full bg-[#EFF6FF] px-3 py-1 text-[12px] font-bold tracking-[0.02em] text-[#2457D6] sm:inline-flex">
                {headerBadge}
              </span>
            ) : null}
            {showExploreNav ? (
              <nav className="hidden items-center gap-6 md:flex" aria-label="Điều hướng khám phá">
                <Link
                  to="/rooms"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#475569] transition-colors hover:text-[#2457D6]"
                >
                  <Search className="h-4 w-4" />
                  <span>Tìm phòng</span>
                </Link>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#475569] transition-colors hover:text-[#2457D6]"
                >
                  <MapIcon className="h-4 w-4" />
                  <span>Bản đồ</span>
                </Link>
              </nav>
            ) : null}
          </div>

          <div className="flex items-center gap-2.5">
            {topActions}

            <Link
              to="/"
              className={`${
                showExploreNav ? 'hidden sm:inline-flex' : 'inline-flex'
              } h-9 items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 text-[13.5px] font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC]`}
            >
              <Home className="h-4 w-4 text-[#2457D6]" />
              <span>Trang chủ</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-white text-[#0F172A] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen ? (
          <div className="max-h-[80vh] overflow-y-auto border-t border-[#E2E8F0] bg-white px-4 pb-5 pt-3 shadow-[0_14px_30px_rgba(15,23,42,0.08)] lg:hidden">
            <div className="mb-3 rounded-[12px] bg-[#F8FAFC] px-3.5 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#2457D6]">
                {portalTitle}
              </p>
              <p className="mt-0.5 truncate text-[13.5px] font-semibold text-[#0F172A]">
                {email ?? accountDisplayName}
              </p>
              {accountSubtitle ? (
                <p className="mt-0.5 truncate text-[12px] text-[#64748B]">{accountSubtitle}</p>
              ) : null}
            </div>

            <nav aria-label="Điều hướng tài khoản">{renderNavGroups(() => setMobileMenuOpen(false))}</nav>

            <div className="mt-3 flex flex-col gap-2 border-t border-[#F1F5F9] pt-3">
              {showExploreNav ? (
                <Link
                  to="/rooms"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-[12px] px-3.5 py-2 text-[14px] font-medium text-[#475569] hover:bg-[#F8FAFC]"
                >
                  <Search className="h-4 w-4" />
                  <span>Tìm phòng</span>
                </Link>
              ) : null}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-[14px] font-semibold text-[#B91C1C] outline-none hover:bg-[#FEE2E2]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2457D6]"
              >
                <LogOut className="h-4 w-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        ) : null}
      </header>

      <div
        className={`roomie-container-wide flex-1 ${
          compactSpacing ? 'py-5 sm:py-6' : 'py-6 sm:py-8'
        }`}
      >
        <nav
          aria-label="Đường dẫn"
          className={`flex flex-wrap items-center gap-1.5 text-[13px] leading-5 text-[#64748B] ${
            compactSpacing ? 'mb-4' : 'mb-5'
          }`}
        >
          <Link to="/" className="font-medium transition-colors hover:text-[#2457D6]">
            Trang chủ
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
          <Link to={basePath} className="font-medium transition-colors hover:text-[#2457D6]">
            {breadcrumbRootLabel}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
          <span className="font-semibold text-[#0F172A]">{currentBreadcrumbLabel}</span>
        </nav>

        <div
          className={`grid lg:grid-cols-[256px_1fr] lg:items-start ${
            compactSpacing ? 'gap-5' : 'gap-6'
          }`}
        >
          {/* Desktop Sidebar */}
          <aside
            className={`hidden rounded-[18px] border border-[#E2E8F0]/75 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] lg:sticky lg:block ${
              compactSpacing ? 'lg:top-[88px]' : 'lg:top-[94px]'
            }`}
          >
            <div className="mb-3 px-3.5 py-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#2457D6]">
                {portalTitle}
              </p>
              <p className="mt-1 truncate text-[14px] font-semibold text-[#0F172A]">
                {email ?? accountDisplayName}
              </p>
              {accountSubtitle ? (
                <p className="mt-0.5 truncate text-[12px] text-[#64748B]">{accountSubtitle}</p>
              ) : null}
            </div>

            <nav aria-label={`Menu ${portalTitle.toLowerCase()}`}>{renderNavGroups()}</nav>

            <div className="mt-4 border-t border-[#F1F5F9] pt-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-[14px] font-semibold text-[#B91C1C] outline-none transition-colors hover:bg-[#FEE2E2]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2457D6]"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
