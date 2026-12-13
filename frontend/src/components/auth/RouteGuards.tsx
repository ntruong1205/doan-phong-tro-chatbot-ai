import type { ReactNode } from 'react'
import { Loader2, ShieldAlert } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import type { UserRole } from '../../types/api'
import { getHomePathForRole } from '../../utils/authHelpers'

function AuthCheckingScreen() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="flex items-center gap-3 rounded-[14px] bg-white px-5 py-3.5 text-[14px] font-medium text-[#475569] shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
        <Loader2 className="h-4 w-4 animate-spin text-[#2457D6]" />
        <span>Đang kiểm tra phiên đăng nhập...</span>
      </div>
    </div>
  )
}

export function GuestGuard({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()

  if (status === 'checking') {
    return <AuthCheckingScreen />
  }

  if (status === 'authenticated' && user) {
    return <Navigate to={getHomePathForRole(user.role)} replace />
  }

  return <>{children}</>
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles?: readonly UserRole[]
  children: ReactNode
}) {
  const { status, user } = useAuth()
  const location = useLocation()

  if (status === 'checking') {
    return <AuthCheckingScreen />
  }

  if (status !== 'authenticated' || !user) {
    return <Navigate to="/auth" state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <section className="roomie-container py-16">
        <div className="mx-auto max-w-[520px] rounded-[18px] bg-white p-8 text-center shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#B91C1C]">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <h1 className="mt-4 text-[20px] font-extrabold text-[#0F172A]">
            Không có quyền truy cập
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">
            Tài khoản hiện tại của bạn không thuộc nhóm vai trò được phép truy cập trang này.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={getHomePathForRole(user.role)}
              className="inline-flex h-10 items-center rounded-[10px] bg-[#2457D6] px-5 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
            >
              Về không gian của tôi
            </Link>
            <Link
              to="/"
              className="inline-flex h-10 items-center rounded-[10px] bg-[#F1F5F9] px-4 text-[13.5px] font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
            >
              Trang chủ
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return <>{children}</>
}
