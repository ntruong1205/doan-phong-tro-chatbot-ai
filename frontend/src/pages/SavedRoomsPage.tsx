import { Heart, LogIn } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { PortalShell } from '../components/common/PortalShell'
import { useAuth } from '../hooks/useAuth'
import { UserRole } from '../types/api'

export function SavedRoomsPage() {
  const { status, user } = useAuth()

  if (status === 'authenticated' && user?.role === UserRole.Student) {
    return <Navigate to="/student/saved" replace />
  }

  return (
    <PortalShell
      badge="Phòng đã lưu"
      title="Đăng nhập để xem phòng đã lưu"
      description="Danh sách phòng yêu thích được gắn với tài khoản sinh viên của bạn để thuận tiện theo dõi và so sánh."
    >
      <div className="flex flex-col items-start justify-between gap-4 rounded-[16px] bg-[#F8FAFC] p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5 sm:items-center">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2457D6]">
            <Heart className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[15.5px] font-bold text-[#0F172A]">Yêu cầu tài khoản sinh viên</h2>
            <p className="mt-0.5 text-[13.5px] text-[#64748B]">
              Vui lòng đăng nhập hoặc đăng ký tài khoản sinh viên để sử dụng danh sách phòng đã lưu.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            to="/auth"
            className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#2457D6] px-4 text-[13.5px] font-semibold text-white hover:bg-[#1D46B3]"
          >
            <LogIn className="h-4 w-4" />
            <span>Đăng nhập</span>
          </Link>
          <Link
            to="/rooms"
            className="inline-flex h-10 items-center rounded-[10px] bg-white px-4 text-[13.5px] font-semibold text-[#0F172A] hover:bg-[#EFF6FF]"
          >
            Tìm phòng ngay
          </Link>
        </div>
      </div>
    </PortalShell>
  )
}
