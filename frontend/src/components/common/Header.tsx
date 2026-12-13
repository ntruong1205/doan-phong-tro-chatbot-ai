import { useEffect, useRef, useState } from 'react'
import {
  Building2,
  ChevronDown,
  ClipboardCheck,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { UserRole } from '../../types/api'
import { getHomePathForRole, getRoleLabel } from '../../utils/authHelpers'
import { RoomieLogo } from './RoomieLogo'

const NAV_ITEMS = [
  { label: 'Trang chủ', to: '/', matchPath: '/' },
  { label: 'Tìm phòng', to: '/rooms', matchPath: '/rooms' },
  { label: 'Bản đồ', to: '/map', matchPath: '/map' },
  { label: 'Về Roomie', to: '/about', matchPath: '/about' },
  { label: 'Hợp tác', to: '/partnership', matchPath: '/partnership' },
] as const

export function Header() {
  const { status, user, email, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement | null>(null)
  const location = useLocation()
  const navigate = useNavigate()

  const isAuthenticated = status === 'authenticated' && Boolean(user)
  const role = user?.role

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const closeMenus = () => {
    setMobileOpen(false)
    setAccountMenuOpen(false)
  }

  const isNavActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (item.matchPath === '/') {
      return location.pathname === '/'
    }
    return location.pathname === item.matchPath
  }

  const handleNavClick = (to: string) => {
    closeMenus()
    if (location.pathname === to) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleLogout = () => {
    closeMenus()
    logout()
    navigate('/')
  }

  const favoritesPath = role === UserRole.Student ? '/student/saved' : '/saved'

  const accountLinks =
    role === UserRole.Admin
      ? [
          { label: 'Tổng quan hệ thống', to: '/admin', Icon: LayoutDashboard },
          { label: 'Kiểm duyệt tin đăng', to: '/admin/moderation', Icon: ClipboardCheck },
          { label: 'Hồ sơ cá nhân', to: '/admin/profile', Icon: UserRound },
        ]
      : role === UserRole.Landlord
        ? [
            { label: 'Tổng quan chủ trọ', to: '/landlord', Icon: LayoutDashboard },
            { label: 'Quản lý tin đăng', to: '/landlord/listings', Icon: Building2 },
            { label: 'Hồ sơ cá nhân', to: '/landlord/profile', Icon: UserRound },
          ]
        : [
            { label: 'Tổng quan tài khoản', to: '/student', Icon: LayoutDashboard },
            { label: 'Phòng đã lưu', to: '/student/saved', Icon: Heart },
            { label: 'Hồ sơ cá nhân', to: '/student/profile', Icon: UserRound },
          ]

  return (
    <header className="sticky top-0 z-40 border-b border-[#0F172A]/[0.06] bg-white/88 backdrop-blur-md transition-colors">
      <div className="roomie-container flex h-[78px] items-center justify-between gap-6">
        {/* Left: Logo */}
        <div className="flex shrink-0 items-center">
          <RoomieLogo onClick={closeMenus} />
        </div>

        {/* Center: Primary Navigation */}
        <nav
          className="hidden items-center justify-center gap-7 lg:flex"
          aria-label="Điều hướng chính"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item)
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => handleNavClick(item.to)}
                className={`relative whitespace-nowrap py-2 text-[14.5px] transition-colors duration-200 ${
                  active
                    ? 'font-semibold text-[#2457D6]'
                    : 'font-medium text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[1px] h-[2px] origin-center rounded-full bg-[#2457D6] transition-transform duration-200 ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </Link>
            )
          })}
        </nav>

        {/* Right: Account Actions */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex" ref={dropdownRef}>
          {isAuthenticated && role ? (
            <>
              {role === UserRole.Student ? (
                <Link
                  to="/student/saved"
                  title="Phòng đã lưu"
                  aria-label="Phòng đã lưu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[#475569] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
                >
                  <Heart className="h-[18px] w-[18px]" />
                </Link>
              ) : (
                <Link
                  to={getHomePathForRole(role)}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#EFF6FF] px-4 text-[14px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
                >
                  {role === UserRole.Admin ? (
                    <ShieldCheck className="h-4 w-4" />
                  ) : (
                    <Building2 className="h-4 w-4" />
                  )}
                  <span>{role === UserRole.Admin ? 'Cổng quản trị' : 'Quản lý tin đăng'}</span>
                </Link>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  aria-expanded={accountMenuOpen}
                  className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#F1F5F9] px-3.5 text-[14px] font-semibold text-[#0F172A] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
                >
                  <UserRound className="h-4 w-4 text-[#2457D6]" />
                  <span>Tài khoản</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#64748B] transition-transform ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {accountMenuOpen ? (
                  <div className="absolute right-0 top-12 z-50 w-[240px] rounded-[14px] bg-white p-2 shadow-[0_14px_34px_rgba(15,23,42,0.14)]">
                    <div className="border-b border-[#F1F5F9] px-3 py-2.5">
                      <p className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#2457D6]">
                        {getRoleLabel(role)}
                      </p>
                      {email ? (
                        <p className="mt-0.5 truncate text-[13px] font-medium text-[#475569]">
                          {email}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-1 space-y-0.5">
                      {accountLinks.map(({ label, to, Icon }) => (
                        <Link
                          key={to}
                          to={to}
                          onClick={closeMenus}
                          className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13.5px] font-medium text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#2457D6]"
                        >
                          <Icon className="h-4 w-4 text-[#64748B]" />
                          <span>{label}</span>
                        </Link>
                      ))}
                    </div>

                    <div className="mt-1 border-t border-[#F1F5F9] pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[13.5px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]/60"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <Link
                to={favoritesPath}
                title="Phòng đã lưu"
                aria-label="Phòng đã lưu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[#475569] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
              >
                <Heart className="h-[18px] w-[18px]" />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-10 items-center rounded-[10px] px-3.5 text-[14px] font-semibold text-[#0F172A] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="inline-flex h-10 items-center rounded-[10px] bg-[#2457D6] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          {!isAuthenticated || role === UserRole.Student ? (
            <Link
              to={favoritesPath}
              title="Phòng đã lưu"
              aria-label="Phòng đã lưu"
              onClick={closeMenus}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
            >
              <Heart className="h-[18px] w-[18px]" />
            </Link>
          ) : null}

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#F8FAFC] text-[#0F172A] transition-colors hover:bg-[#EFF6FF] hover:text-[#2457D6]"
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="border-t border-[#0F172A]/[0.06] bg-white px-4 pb-5 pt-3 shadow-[0_14px_30px_rgba(15,23,42,0.08)] lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Điều hướng di động">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => handleNavClick(item.to)}
                  className={`rounded-[10px] px-3.5 py-2.5 text-[15px] transition-colors ${
                    active
                      ? 'bg-[#EFF6FF] font-semibold text-[#2457D6]'
                      : 'font-medium text-[#0F172A] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {isAuthenticated && role ? (
            <div className="mt-4 space-y-2 border-t border-[#0F172A]/[0.06] pt-4">
              <div className="px-1 pb-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#2457D6]">
                  {getRoleLabel(role)}
                </p>
                {email ? <p className="truncate text-[13px] text-[#64748B]">{email}</p> : null}
              </div>

              <Link
                to={getHomePathForRole(role)}
                onClick={closeMenus}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#EFF6FF] px-4 text-[14px] font-semibold text-[#2457D6]"
              >
                {role === UserRole.Admin ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : role === UserRole.Landlord ? (
                  <Building2 className="h-4 w-4" />
                ) : (
                  <LayoutDashboard className="h-4 w-4" />
                )}
                <span>
                  {role === UserRole.Admin
                    ? 'Cổng quản trị'
                    : role === UserRole.Landlord
                      ? 'Quản lý tin đăng'
                      : 'Không gian Sinh viên'}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#F1F5F9] px-4 text-[14px] font-semibold text-[#B91C1C]"
              >
                <LogOut className="h-4 w-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#0F172A]/[0.06] pt-4">
              <Link
                to="/login"
                onClick={closeMenus}
                className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[#F1F5F9] px-4 text-[14px] font-semibold text-[#0F172A]"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                onClick={closeMenus}
                className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[#2457D6] px-4 text-[14px] font-semibold text-white"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </header>
  )
}
