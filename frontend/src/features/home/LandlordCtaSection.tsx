import { ArrowUpRight, Building2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import landlordKeyImg from '../../assets/landlord-key-handover.jpg'
import { useAuth } from '../../hooks/useAuth'
import { UserRole } from '../../types/api'

export function LandlordCtaSection() {
  const { status, user } = useAuth()
  const isLandlord = status === 'authenticated' && user?.role === UserRole.Landlord

  return (
    <section className="roomie-container py-12 sm:py-16">
      <div
        data-aos="fade-up"
        className="overflow-hidden rounded-[20px] bg-[#2457D6] text-white"
      >
        <div className="grid items-center lg:grid-cols-[1.15fr_0.85fr]">
          <div className="p-7 sm:p-10 lg:p-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#EFF6FF]">
              <Building2 className="h-3.5 w-3.5" />
              <span>Dành cho chủ trọ</span>
            </div>

            <h2 className="mt-4 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.18] text-white sm:text-[36px]">
              Phòng trống của bạn,
              <br />
              tổ ấm của ai đó.
            </h2>

            <p className="mt-3.5 max-w-[440px] text-[15px] leading-relaxed text-[#DBEAFE]">
              Đăng tin rõ ràng, cập nhật tình trạng phòng nhanh chóng và tiếp cận đúng sinh viên đang tìm chỗ ở.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={isLandlord ? '/landlord' : '/partnership'}
                className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-white px-6 text-[14.5px] font-bold text-[#2457D6] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#EFF6FF]"
              >
                <span>{isLandlord ? 'Vào cổng chủ trọ' : 'Tìm hiểu hợp tác'}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              {!isLandlord ? (
                <Link
                  to="/register?role=landlord"
                  className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-white/15 px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-white/25"
                >
                  <span>Đăng ký tài khoản chủ trọ</span>
                </Link>
              ) : null}
            </div>
          </div>

          <div className="h-[240px] w-full overflow-hidden sm:h-[300px] lg:h-full">
            <img
              src={landlordKeyImg}
              alt="Khoảnh khắc trao chìa khóa căn phòng mới ấm áp"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
