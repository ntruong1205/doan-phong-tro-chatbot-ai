import { useState } from 'react'
import {
  ArrowUpRight,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import landlordKeyImg from '../assets/landlord-key-handover.jpg'
import partnershipHeroImg from '../assets/partnership-landlord-hero.jpg'
import { useAuth } from '../hooks/useAuth'
import { UserRole } from '../types/api'
import { getHomePathForRole, getRoleLabel } from '../utils/authHelpers'

const BENEFITS = [
  {
    title: 'Tiếp cận đúng đối tượng sinh viên',
    description:
      'Tin đăng hiển thị theo khu vực trường học và bộ lọc nhu cầu giúp giảm trao đổi không phù hợp.',
    Icon: Users,
  },
  {
    title: 'Quản lý phòng trống trực quan',
    description:
      'Chủ trọ dễ dàng cập nhật trạng thái còn phòng hoặc hết phòng và chỉnh sửa thông tin bất cứ lúc nào.',
    Icon: Building2,
  },
  {
    title: 'Thông tin chuẩn hóa tăng độ tin cậy',
    description:
      'Cấu trúc giá thuê, diện tích, tiện ích và bản đồ rõ ràng giúp người thuê dễ cân nhắc trước khi hẹn xem.',
    Icon: ShieldCheck,
  },
] as const

const STEPS = [
  {
    step: '01',
    title: 'Đăng ký chủ trọ',
    description: 'Tạo tài khoản với vai trò Chủ trọ để truy cập không gian quản lý tin đăng riêng.',
  },
  {
    step: '02',
    title: 'Đăng tin',
    description: 'Nhập mô tả, giá thuê, diện tích, tiện ích, hình ảnh thực tế và ghim vị trí bản đồ.',
  },
  {
    step: '03',
    title: 'Kiểm duyệt',
    description: 'Đội ngũ quản trị kiểm tra tính đầy đủ và hợp lệ của tin đăng trước khi duyệt.',
  },
  {
    step: '04',
    title: 'Hiển thị công khai',
    description: 'Tin được duyệt xuất hiện trên trang Tìm phòng và Bản đồ để sinh viên liên hệ.',
  },
] as const

const LANDLORD_TERMS = [
  'Cung cấp thông tin giá thuê, diện tích, địa chỉ và tiện ích đúng với thực tế phòng trọ.',
  'Cập nhật kịp thời tình trạng còn phòng hoặc hết phòng để tránh làm mất thời gian của sinh viên.',
  'Không đăng nội dung trùng lặp, thông tin gây hiểu nhầm hoặc phụ phí không được nêu rõ.',
] as const

const ROOMIE_TERMS = [
  'Kiểm duyệt tin đăng minh bạch, nêu rõ lý do nếu phiên bản cần chỉnh sửa trước khi công khai.',
  'Bảo vệ thông tin liên hệ của chủ trọ, chỉ hiển thị theo đúng quyền truy cập của người dùng.',
  'Cung cấp công cụ quản lý tin, bản đồ vị trí và tiếp nhận báo cáo vi phạm công bằng.',
] as const

const LISTING_STANDARDS = [
  {
    title: 'Giá thuê & diện tích minh bạch',
    detail: 'Ghi rõ giá thuê theo VNĐ/tháng và diện tích sử dụng thực tế theo m².',
    Icon: ClipboardCheck,
  },
  {
    title: 'Vị trí chính xác trên bản đồ',
    detail: 'Tin đăng gửi duyệt bắt buộc phải có địa chỉ chi tiết và ghim tọa độ hợp lệ.',
    Icon: MapPin,
  },
  {
    title: 'Hình ảnh thực tế rõ nét',
    detail: 'Ảnh chụp phản ánh đúng hiện trạng phòng ở, khu vực vệ sinh và không gian chung.',
    Icon: Camera,
  },
] as const

const FAQS = [
  {
    question: 'Làm thế nào để bắt đầu đăng tin phòng trọ trên Roomie?',
    answer:
      'Bạn chỉ cần chọn Đăng ký tài khoản với vai trò Chủ trọ. Sau khi đăng nhập, bạn sẽ vào được Cổng Chủ trọ để tạo và quản lý các tin đăng của mình.',
  },
  {
    question: 'Tôi đã có tài khoản Sinh viên, có chuyển trực tiếp sang Chủ trọ được không?',
    answer:
      'Mỗi tài khoản trên Roomie gắn với một vai trò cố định để đảm bảo phân quyền rõ ràng. Nếu bạn muốn đăng tin cho thuê, vui lòng đăng ký tài khoản Chủ trọ bằng email riêng.',
  },
  {
    question: 'Vì sao tin đăng phải qua bước kiểm duyệt trước khi hiển thị?',
    answer:
      'Kiểm duyệt giúp đảm bảo mọi tin công khai đều có thông tin đầy đủ, có vị trí hợp lệ trên bản đồ và hạn chế nội dung sai sự thật gây bất tiện cho sinh viên.',
  },
  {
    question: 'Khi chỉnh sửa tin đã được duyệt thì có cần duyệt lại không?',
    answer:
      'Nếu bạn thay đổi các thông tin quan trọng như giá thuê, địa chỉ, tọa độ hoặc mô tả, phiên bản cập nhật sẽ được chuyển qua hàng đợi kiểm duyệt lại trước khi áp dụng công khai.',
  },
  {
    question: 'Khi phòng đã có người thuê thì tôi cập nhật thế nào?',
    answer:
      'Trong mục Quản lý tin đăng của Cổng Chủ trọ, bạn có thể chuyển nhanh tình trạng phòng sang Hết phòng hoặc tạm ẩn tin cho đến khi có phòng trống trở lại.',
  },
] as const

export function PartnershipPage() {
  const { status, user } = useAuth()
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const isAuthenticated = status === 'authenticated' && Boolean(user)
  const role = user?.role
  const isLandlord = isAuthenticated && role === UserRole.Landlord

  const renderPrimaryCta = (variant: 'hero' | 'banner') => {
    if (isLandlord) {
      return (
        <Link
          to="/landlord"
          className={`inline-flex h-12 items-center gap-2 rounded-[12px] px-6 text-[14.5px] font-bold transition-colors ${
            variant === 'hero'
              ? 'bg-[#2457D6] text-white hover:bg-[#1D46B3]'
              : 'bg-white text-[#2457D6] hover:bg-[#EFF6FF]'
          }`}
        >
          <span>Vào cổng chủ trọ</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      )
    }

    if (isAuthenticated && role) {
      return (
        <Link
          to={getHomePathForRole(role)}
          className={`inline-flex h-12 items-center gap-2 rounded-[12px] px-6 text-[14.5px] font-bold transition-colors ${
            variant === 'hero'
              ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
              : 'bg-white text-[#2457D6] hover:bg-[#EFF6FF]'
          }`}
        >
          <span>Quay lại không gian {getRoleLabel(role)}</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      )
    }

    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/register?role=landlord"
          className={`inline-flex h-12 items-center gap-2 rounded-[12px] px-6 text-[14.5px] font-bold transition-colors ${
            variant === 'hero'
              ? 'bg-[#2457D6] text-white hover:bg-[#1D46B3]'
              : 'bg-white text-[#2457D6] hover:bg-[#EFF6FF]'
          }`}
        >
          <span>Trở thành đối tác</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
        <Link
          to="/login"
          className={`inline-flex h-12 items-center gap-2 rounded-[12px] px-5 text-[14.5px] font-semibold transition-colors ${
            variant === 'hero'
              ? 'border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
              : 'bg-white/15 text-white hover:bg-white/25'
          }`}
        >
          <span>Đăng nhập chủ trọ</span>
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Section 1: Hero */}
      <section className="bg-white py-12 sm:py-16 lg:py-20">
        <div className="roomie-container grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              HỢP TÁC CÙNG ROOMIE
            </p>
            <h1 className="mt-4 text-[34px] font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0F172A] sm:text-[46px]">
              Đồng hành đưa phòng trọ uy tín đến đúng sinh viên cần tìm.
            </h1>
            <p className="mt-5 max-w-[540px] text-[16px] leading-[1.7] text-[#475569]">
              Roomie cung cấp không gian quản lý tin đăng rõ ràng giúp chủ trọ trình bày trung thực thông tin phòng trống, cập nhật tình trạng kịp thời và kết nối thuận tiện với người thuê.
            </p>

            <div className="mt-8 space-y-3">
              {renderPrimaryCta('hero')}
              {isAuthenticated && !isLandlord && role ? (
                <p className="text-[13px] text-[#64748B]">
                  Bạn đang đăng nhập bằng tài khoản <strong>{getRoleLabel(role)}</strong>. Chức năng đăng tin chỉ áp dụng cho tài khoản vai trò Chủ trọ.
                </p>
              ) : null}
            </div>
          </div>

          <div
            data-aos="fade-up"
            data-aos-delay="100"
            className="overflow-hidden rounded-[22px] bg-[#EFF6FF] shadow-[0_20px_50px_rgba(15,23,42,0.08)]"
          >
            <img
              src={partnershipHeroImg}
              alt="Chủ trọ đón tiếp và giới thiệu phòng trọ gọn gàng cho người thuê"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Lợi ích dành cho chủ trọ */}
      <section className="bg-[#F8FAFC] py-14 sm:py-20">
        <div className="roomie-container">
          <div className="max-w-[620px]" data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              LỢI ÍCH ĐỐI TÁC
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] text-[#0F172A] sm:text-[36px]">
              Quản lý tin đăng gọn nhẹ, kết nối đúng nhu cầu
            </h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {BENEFITS.map(({ title, description, Icon }, idx) => (
              <div
                key={title}
                data-aos="fade-up"
                data-aos-delay={idx * 60}
                className="flex flex-col justify-between rounded-[20px] border border-[#E2E8F0]/80 bg-white p-7"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#EFF6FF] text-[#2457D6]">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="mt-6">
                  <h3 className="text-[18px] font-bold text-[#0F172A]">{title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-[#64748B]">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Quy trình tham gia */}
      <section className="bg-white py-14 sm:py-20">
        <div className="roomie-container">
          <div className="max-w-[600px]" data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              QUY TRÌNH THAM GIA
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] text-[#0F172A] sm:text-[36px]">
              Bốn bước đưa phòng trọ lên nền tảng
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, idx) => (
              <div
                key={item.step}
                data-aos="fade-up"
                data-aos-delay={idx * 60}
                className="border-t-2 border-[#2457D6] pt-5"
              >
                <span className="text-[28px] font-extrabold tracking-[-0.03em] text-[#2457D6]">
                  {item.step}
                </span>
                <h3 className="mt-2.5 text-[18px] font-bold text-[#0F172A]">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Quyền lợi và trách nhiệm hai bên */}
      <section className="bg-[#F8FAFC] py-14 sm:py-20">
        <div className="roomie-container">
          <div className="max-w-[600px]" data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              CAM KẾT SONG HÀNH
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] text-[#0F172A] sm:text-[36px]">
              Quyền lợi và trách nhiệm của hai bên
            </h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div data-aos="fade-up" className="rounded-[20px] bg-white p-7 sm:p-8">
              <h3 className="text-[19px] font-bold text-[#0F172A]">Trách nhiệm từ phía Chủ trọ</h3>
              <ul className="mt-5 space-y-3.5">
                {LANDLORD_TERMS.map((term) => (
                  <li key={term} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-[#475569]">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2457D6]" />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div data-aos="fade-up" data-aos-delay="80" className="rounded-[20px] bg-[#EFF6FF] p-7 sm:p-8">
              <h3 className="text-[19px] font-bold text-[#0F172A]">Cam kết từ nền tảng Roomie</h3>
              <ul className="mt-5 space-y-3.5">
                {ROOMIE_TERMS.map((term) => (
                  <li key={term} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-[#334155]">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Tiêu chuẩn tin đăng và chính sách kiểm duyệt */}
      <section className="bg-[#0F172A] py-14 text-white sm:py-20">
        <div className="roomie-container">
          <div className="max-w-[640px]" data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#93C5FD]">
              TIÊU CHUẨN TIN ĐĂNG
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] sm:text-[36px]">
              Chính sách kiểm duyệt đảm bảo chất lượng hiển thị
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#CBD5E1]">
              Tất cả tin đăng mới hoặc bản cập nhật quan trọng đều đi qua quy trình rà soát trước khi hiển thị công khai.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {LISTING_STANDARDS.map(({ title, detail, Icon }, idx) => (
              <div
                key={title}
                data-aos="fade-up"
                data-aos-delay={idx * 60}
                className="rounded-[18px] bg-white/[0.06] p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/10 text-[#93C5FD]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[17px] font-bold text-white">{title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#94A3B8]">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: FAQ dành cho chủ trọ */}
      <section className="bg-white py-14 sm:py-20">
        <div className="roomie-container grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              CÂU HỎI THƯỜNG GẶP
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] text-[#0F172A] sm:text-[34px]">
              Giải đáp dành cho chủ trọ
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#64748B]">
              Những thông tin thường được quan tâm khi bắt đầu quản lý phòng trọ trên Roomie.
            </p>
          </div>

          <div data-aos="fade-up" className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index
              return (
                <div key={faq.question} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-1 text-left"
                  >
                    <span className="text-[15.5px] font-bold text-[#0F172A]">{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#64748B] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#2457D6]' : ''
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <p className="mt-2.5 pr-8 text-[14.5px] leading-relaxed text-[#475569]">
                      {faq.answer}
                    </p>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Section 7: CTA cuối trang */}
      <section className="bg-[#F8FAFC] py-14 sm:py-20">
        <div className="roomie-container">
          <div
            data-aos="fade-up"
            className="overflow-hidden rounded-[22px] bg-[#2457D6] text-white"
          >
            <div className="grid items-center lg:grid-cols-[1.15fr_0.85fr]">
              <div className="p-8 sm:p-11 lg:p-12">
                <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#BFDBFE]">
                  TRỞ THÀNH ĐỐI TÁC
                </p>
                <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.18] sm:text-[36px]">
                  Sẵn sàng đăng tin phòng trọ rõ ràng và minh bạch.
                </h2>
                <p className="mt-3.5 max-w-[460px] text-[15px] leading-relaxed text-[#DBEAFE]">
                  Bắt đầu tạo tài khoản Chủ trọ hoặc đăng nhập để quản lý danh sách phòng trọ của bạn trên Roomie.
                </p>

                <div className="mt-7">{renderPrimaryCta('banner')}</div>
              </div>

              <div className="h-[240px] w-full overflow-hidden sm:h-[300px] lg:h-full">
                <img
                  src={landlordKeyImg}
                  alt="Trao chìa khóa căn phòng sạch sẽ cho sinh viên thuê trọ"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
