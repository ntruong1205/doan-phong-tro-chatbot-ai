import { Link } from 'react-router-dom'
import { RoomieLogo } from './RoomieLogo'

export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-[#CBD5E1]">
      <div className="roomie-container py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          <div>
            <RoomieLogo tone="light" />
            <p className="mt-4 max-w-[300px] text-[14px] leading-relaxed text-[#94A3B8]">
              Tìm đúng phòng. An tâm học tập. Nền tảng kết nối sinh viên với phòng trọ rõ ràng thông tin và được kiểm duyệt trước khi hiển thị.
            </p>
          </div>

          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] text-white">
              Khám phá
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              <li>
                <Link to="/" className="text-[#94A3B8] transition-colors hover:text-white">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link to="/rooms" className="text-[#94A3B8] transition-colors hover:text-white">
                  Tìm phòng
                </Link>
              </li>
              <li>
                <Link to="/map" className="text-[#94A3B8] transition-colors hover:text-white">
                  Bản đồ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] text-white">
              Tài khoản
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              <li>
                <Link to="/saved" className="text-[#94A3B8] transition-colors hover:text-white">
                  Phòng đã lưu
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-[#94A3B8] transition-colors hover:text-white">
                  Đăng nhập
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-[#94A3B8] transition-colors hover:text-white">
                  Đăng ký
                </Link>
              </li>
              <li>
                <Link to="/student" className="text-[#94A3B8] transition-colors hover:text-white">
                  Dành cho sinh viên
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] text-white">
              Dành cho chủ trọ
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              <li>
                <Link to="/partnership" className="text-[#94A3B8] transition-colors hover:text-white">
                  Dành cho chủ trọ
                </Link>
              </li>
              <li>
                <Link
                  to="/register?role=landlord"
                  className="text-[#94A3B8] transition-colors hover:text-white"
                >
                  Đăng ký đối tác
                </Link>
              </li>
              <li>
                <Link to="/landlord" className="text-[#94A3B8] transition-colors hover:text-white">
                  Quản lý tin đăng
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] text-white">
              Giới thiệu
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              <li>
                <Link to="/about" className="text-[#94A3B8] transition-colors hover:text-white">
                  Về Roomie
                </Link>
              </li>
              <li>
                <Link to="/partnership" className="text-[#94A3B8] transition-colors hover:text-white">
                  Hợp tác
                </Link>
              </li>
              <li className="text-[#64748B]">Thông tin phòng được kiểm duyệt</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-[#64748B] sm:flex-row sm:items-center">
          <span>© 2026 Roomie. Nền tảng tìm phòng trọ cho sinh viên.</span>
          <span>Tìm đúng phòng · An tâm học tập</span>
        </div>
      </div>
    </footer>
  )
}
