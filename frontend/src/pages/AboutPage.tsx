import {
  ArrowDown,
  ArrowUpRight,
  Building2,
  ClipboardCheck,
  Compass,
  HeartHandshake,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { RoomieAILogo } from '../components/chat/RoomieAILogo'
import aboutEcosystemStudentImg from '../assets/about-ecosystem-student.jpg'
import aboutHeroImg from '../assets/about-student-hero.jpg'
import partnershipLandlordImg from '../assets/partnership-landlord-hero.jpg'
import roomieHeroStudentImg from '../assets/roomie-hero-student.jpg'
import type { PublicLayoutOutletContext } from '../layouts/PublicLayout'

const PAIN_POINTS = [
  {
    step: '01',
    title: 'Mất thời gian tìm kiếm phòng',
    description:
      'Thông tin phòng trọ phân tán ở nhiều nguồn rời rạc, khó đối chiếu phòng nào vẫn còn trống.',
  },
  {
    step: '02',
    title: 'Thông tin giá thuê và tiện ích thiếu rõ ràng',
    description:
      'Chi phí thực tế, diện tích và các tiện nghi đi kèm thường không được trình bày thống nhất.',
  },
  {
    step: '03',
    title: 'Khó lựa chọn vị trí phù hợp với việc học',
    description:
      'Sinh viên năm nhất hoặc chuyển khu vực khó hình dung khoảng cách từ phòng trọ đến trường.',
  },
  {
    step: '04',
    title: 'Khó kết nối với chủ trọ',
    description:
      'Việc liên hệ trực tiếp, kiểm chứng thông tin và trao đổi xem phòng còn nhiều trở ngại.',
  },
] as const

const ECOSYSTEM_ROLES = [
  {
    eyebrow: '01 · DÀNH CHO SINH VIÊN',
    title: 'Tìm kiếm, lưu phòng, liên hệ và đánh giá.',
    description:
      'Sinh viên dễ dàng lọc phòng theo khu vực, ngân sách và tiện ích; lưu lại những lựa chọn phù hợp để so sánh, kết nối với chủ trọ và để lại đánh giá thực tế sau khi trải nghiệm.',
    image: aboutEcosystemStudentImg,
    alt: 'Sinh viên Việt Nam học tập trong không gian phòng trọ gọn gàng và đầy ánh sáng',
    ctaLabel: 'Tìm phòng phù hợp',
    ctaTo: '/rooms',
  },
  {
    eyebrow: '02 · DÀNH CHO CHỦ TRỌ',
    title: 'Đăng tin, quản lý phòng và kết nối người thuê.',
    description:
      'Chủ trọ chủ động tạo tin đăng theo cấu trúc chuẩn hóa, ghim vị trí chính xác trên bản đồ, cập nhật tình trạng còn phòng hay hết phòng và tiếp cận đúng đối tượng sinh viên.',
    image: partnershipLandlordImg,
    alt: 'Chủ trọ giới thiệu không gian phòng studio sạch sẽ cho người thuê',
    ctaLabel: 'Tìm hiểu hợp tác',
    ctaTo: '/partnership',
  },
  {
    eyebrow: '03 · NỀN TẢNG ROOMIE',
    title: 'Kiểm duyệt tin đăng, quản lý thông tin và xử lý vi phạm.',
    description:
      'Đội ngũ quản trị rà soát nội dung và vị trí bản đồ trước khi tin đăng hiển thị công khai, đồng thời tiếp nhận phản ánh để giữ môi trường tìm phòng minh bạch và đáng tin cậy.',
    image: roomieHeroStudentImg,
    alt: 'Không gian sinh hoạt chung hiện đại và an tâm cho sinh viên',
    ctaLabel: 'Xem bản đồ phòng trọ',
    ctaTo: '/map',
  },
] as const

const TECH_PILLARS = [
  {
    id: 'ai',
    title: 'Roomie AI',
    badge: 'Đang hoàn thiện',
    description:
      'Hỗ trợ diễn đạt nhu cầu tìm phòng bằng tiếng Việt tự nhiên về khu vực, ngân sách và tiện ích mong muốn.',
    Icon: null,
  },
  {
    id: 'map',
    title: 'Bản đồ phòng trọ',
    badge: 'Đã triển khai',
    description:
      'Quan sát trực quan phân bố phòng trọ theo từng khu vực và đối chiếu khoảng cách tới trường học.',
    Icon: MapPin,
  },
  {
    id: 'filters',
    title: 'Bộ lọc tìm kiếm theo nhu cầu',
    badge: 'Đã triển khai',
    description:
      'Lọc nhanh theo khu vực, khoảng giá thuê hàng tháng, diện tích và các tiện ích thiết yếu.',
    Icon: SlidersHorizontal,
  },
  {
    id: 'moderation',
    title: 'Quy trình kiểm duyệt tin đăng',
    badge: 'Đã triển khai',
    description:
      'Mỗi phiên bản tin đăng đều được kiểm tra thông tin và vị trí trước khi hiển thị công khai.',
    Icon: ClipboardCheck,
  },
] as const

export function AboutPage() {
  const outletContext = useOutletContext<PublicLayoutOutletContext | undefined>()

  const scrollToStory = () => {
    const el = document.getElementById('why-roomie')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div>
      {/* Section 1: Hero */}
      <section className="bg-white py-12 sm:py-16 lg:py-20">
        <div className="roomie-container grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              CÂU CHUYỆN ROOMIE.
            </p>
            <h1 className="mt-4 text-[34px] font-extrabold tracking-[-0.03em] leading-[1.12] text-[#0F172A] sm:text-[46px] lg:text-[50px]">
              Mỗi hành trình lớn bắt đầu từ một nơi ở nhỏ.
            </h1>
            <p className="mt-5 max-w-[540px] text-[16px] leading-[1.7] text-[#475569]">
              Roomie là nền tảng tìm phòng trọ dành riêng cho sinh viên, tập trung chuẩn hóa thông tin chỗ ở và kết nối trực tiếp với chủ trọ theo cách rõ ràng, tin cậy.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={scrollToStory}
                className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-[#2457D6] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
              >
                <span>Khám phá Roomie</span>
                <ArrowDown className="h-4 w-4" />
              </button>
              <Link
                to="/rooms"
                className="inline-flex h-12 items-center gap-2 rounded-[12px] border border-[#E2E8F0] bg-white px-5 text-[14.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                <span>Xem phòng hiện có</span>
                <ArrowUpRight className="h-4 w-4 text-[#2457D6]" />
              </Link>
            </div>
          </div>

          <div
            data-aos="fade-up"
            data-aos-delay="100"
            className="overflow-hidden rounded-[22px] bg-[#EFF6FF] shadow-[0_20px_50px_rgba(15,23,42,0.08)]"
          >
            <img
              src={aboutHeroImg}
              alt="Sinh viên Việt Nam sắp xếp không gian sống gọn gàng trong căn phòng mới"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Vì sao Roomie ra đời */}
      <section id="why-roomie" className="bg-[#F8FAFC] py-14 sm:py-20">
        <div className="roomie-container grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-14">
          <div data-aos="fade-up" className="lg:sticky lg:top-28">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              VÌ SAO ROOMIE RA ĐỜI?
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] text-[#0F172A] sm:text-[36px]">
              Giải quyết những băn khoăn quen thuộc khi tìm phòng trọ.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#475569]">
              Thay vì phải tự chắp vá thông tin qua hàng loạt bài đăng thiếu đồng nhất, Roomie hướng đến một nơi tập trung dữ liệu phòng trọ có cấu trúc rõ ràng — nơi sinh viên biết chính xác giá thuê, diện tích, vị trí và tiện ích trước khi quyết định đi xem phòng.
            </p>
          </div>

          <div data-aos="fade-up" className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {PAIN_POINTS.map((item) => (
              <div key={item.step} className="flex gap-5 py-6 sm:gap-7">
                <span className="shrink-0 text-[22px] font-extrabold tracking-[-0.03em] text-[#2457D6]">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-[18px] font-bold text-[#0F172A]">{item.title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#64748B]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Sứ mệnh và tầm nhìn */}
      <section className="bg-white py-14 sm:py-20">
        <div className="roomie-container">
          <div className="max-w-[620px]" data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              ĐỊNH HƯỚNG PHÁT TRIỂN
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] text-[#0F172A] sm:text-[36px]">
              Sứ mệnh và tầm nhìn của Roomie
            </h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <article
              data-aos="fade-up"
              className="flex flex-col justify-between rounded-[20px] bg-[#0F172A] p-8 text-white sm:p-10"
            >
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#2457D6] text-white">
                  <Compass className="h-5 w-5" />
                </span>
                <p className="mt-6 text-[12px] font-bold uppercase tracking-[0.1em] text-[#93C5FD]">
                  Sứ mệnh
                </p>
                <h3 className="mt-2.5 text-[24px] font-extrabold tracking-[-0.02em] leading-[1.3] sm:text-[28px]">
                  Đơn giản hóa hành trình tìm phòng trọ, giúp sinh viên an tâm học tập.
                </h3>
              </div>
              <p className="mt-6 text-[14.5px] leading-relaxed text-[#CBD5E1]">
                Giảm bớt áp lực chuyển chỗ ở đầu năm học bằng công cụ tìm kiếm trực quan, thông tin chuẩn xác và quy trình kết nối rõ ràng.
              </p>
            </article>

            <article
              data-aos="fade-up"
              data-aos-delay="80"
              className="flex flex-col justify-between rounded-[20px] bg-[#EFF6FF] p-8 text-[#0F172A] sm:p-10"
            >
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#2457D6] text-white">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                <p className="mt-6 text-[12px] font-bold uppercase tracking-[0.1em] text-[#2457D6]">
                  Tầm nhìn
                </p>
                <h3 className="mt-2.5 text-[24px] font-extrabold tracking-[-0.02em] leading-[1.3] sm:text-[28px]">
                  Hướng đến nền tảng kết nối sinh viên và chủ trọ minh bạch, thuận tiện.
                </h3>
              </div>
              <p className="mt-6 text-[14.5px] leading-relaxed text-[#475569]">
                Xây dựng chuẩn chung về cách trình bày thông tin phòng trọ và tương tác hai chiều có kiểm chứng giữa người tìm phòng và chủ trọ.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Section 4: Giá trị cốt lõi (Bento Grid) */}
      <section className="bg-[#F8FAFC] py-14 sm:py-20">
        <div className="roomie-container">
          <div className="max-w-[600px]" data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              GIÁ TRỊ CỐT LÕI
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] text-[#0F172A] sm:text-[36px]">
              Bốn nguyên tắc dẫn đường cho mọi tính năng
            </h2>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-12">
            <div
              data-aos="fade-up"
              className="flex flex-col justify-between rounded-[20px] bg-[#2457D6] p-7 text-white sm:p-8 lg:col-span-7"
            >
              <ShieldCheck className="h-7 w-7 text-[#BFDBFE]" />
              <div className="mt-8">
                <h3 className="text-[22px] font-bold tracking-[-0.02em]">Minh bạch thông tin</h3>
                <p className="mt-2 max-w-[460px] text-[14.5px] leading-relaxed text-[#DBEAFE]">
                  Mỗi tin đăng thể hiện rõ giá thuê, diện tích, địa chỉ và tọa độ trên bản đồ, được rà soát trước khi công khai.
                </p>
              </div>
            </div>

            <div
              data-aos="fade-up"
              data-aos-delay="60"
              className="flex flex-col justify-between rounded-[20px] border border-[#E2E8F0] bg-white p-7 text-[#0F172A] sm:p-8 lg:col-span-5"
            >
              <Users className="h-7 w-7 text-[#2457D6]" />
              <div className="mt-8">
                <h3 className="text-[20px] font-bold tracking-[-0.02em]">Sinh viên là trung tâm</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#64748B]">
                  Mọi luồng tìm kiếm, lưu phòng và liên hệ được thiết kế xoay quanh nhu cầu thực tế của sinh viên.
                </p>
              </div>
            </div>

            <div
              data-aos="fade-up"
              data-aos-delay="80"
              className="flex flex-col justify-between rounded-[20px] bg-[#EFF6FF] p-7 text-[#0F172A] sm:p-8 lg:col-span-5"
            >
              <RoomieAILogo tone="brand" size={28} />
              <div className="mt-8">
                <h3 className="text-[20px] font-bold tracking-[-0.02em]">Công nghệ thông minh</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#475569]">
                  Kết hợp bản đồ số, bộ lọc chính xác và chuẩn bị trợ lý Roomie AI để rút ngắn thời gian chọn phòng.
                </p>
              </div>
            </div>

            <div
              data-aos="fade-up"
              data-aos-delay="120"
              className="flex flex-col justify-between rounded-[20px] bg-[#0F172A] p-7 text-white sm:p-8 lg:col-span-7"
            >
              <Building2 className="h-7 w-7 text-[#93C5FD]" />
              <div className="mt-8">
                <h3 className="text-[22px] font-bold tracking-[-0.02em]">Kết nối bền vững</h3>
                <p className="mt-2 max-w-[460px] text-[14.5px] leading-relaxed text-[#CBD5E1]">
                  Đồng hành cùng chủ trọ uy tín trong việc quản lý phòng trống và xây dựng trải nghiệm thuê trọ văn minh, lâu dài.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Hệ sinh thái Roomie */}
      <section className="bg-white py-14 sm:py-20">
        <div className="roomie-container">
          <div className="max-w-[640px]" data-aos="fade-up">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
              HỆ SINH THÁI ROOMIE
            </p>
            <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] text-[#0F172A] sm:text-[36px]">
              Ba vai trò phối hợp trong một nền tảng thống nhất
            </h2>
          </div>

          <div className="mt-10 space-y-12 lg:space-y-16">
            {ECOSYSTEM_ROLES.map((item, idx) => {
              const reversed = idx % 2 === 1
              return (
                <div
                  key={item.title}
                  data-aos="fade-up"
                  className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12"
                >
                  <div className={reversed ? 'lg:order-2' : ''}>
                    <div className="overflow-hidden rounded-[20px] bg-[#EFF6FF]">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  </div>

                  <div className={reversed ? 'lg:order-1' : ''}>
                    <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#2457D6]">
                      {item.eyebrow}
                    </p>
                    <h3 className="mt-2.5 text-[24px] font-extrabold tracking-[-0.02em] leading-[1.25] text-[#0F172A] sm:text-[28px]">
                      {item.title}
                    </h3>
                    <p className="mt-3.5 text-[15px] leading-[1.7] text-[#475569]">
                      {item.description}
                    </p>
                    <Link
                      to={item.ctaTo}
                      className="mt-6 inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#2457D6] hover:underline"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Công nghệ Roomie */}
      <section className="bg-[#0F172A] py-14 text-white sm:py-20">
        <div className="roomie-container">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between" data-aos="fade-up">
            <div className="max-w-[600px]">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#93C5FD]">
                CÔNG NGHỆ ROOMIE
              </p>
              <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.2] sm:text-[36px]">
                Tìm đúng phòng nhanh hơn với công cụ đồng bộ
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#CBD5E1]">
                Từ tìm kiếm bằng bộ lọc, đối chiếu trên bản đồ đến trợ lý Roomie AI đang được hoàn thiện — tất cả hướng tới sự chính xác và tiết kiệm thời gian.
              </p>
            </div>

            <button
              type="button"
              onClick={() => outletContext?.openChatbot()}
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[12px] bg-[#2457D6] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
            >
              <RoomieAILogo tone="inverse" size={18} />
              <span>Trải nghiệm Roomie AI</span>
            </button>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TECH_PILLARS.map(({ id, title, badge, description, Icon }, idx) => (
              <div
                key={id}
                data-aos="fade-up"
                data-aos-delay={idx * 60}
                className="flex flex-col justify-between rounded-[18px] bg-white/[0.06] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/10 text-[#93C5FD]">
                      {Icon ? <Icon className="h-5 w-5" /> : <RoomieAILogo tone="soft" size={22} />}
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#BFDBFE]">
                      {badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[17px] font-bold text-white">{title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#94A3B8]">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Final CTA */}
      <section className="bg-white py-14 sm:py-20">
        <div className="roomie-container">
          <div
            data-aos="fade-up"
            className="flex flex-col items-start justify-between gap-6 rounded-[22px] bg-[#2457D6] p-8 text-white sm:p-12 lg:flex-row lg:items-center"
          >
            <div className="max-w-[540px]">
              <h2 className="text-[28px] font-extrabold tracking-[-0.03em] leading-[1.18] sm:text-[36px]">
                Nơi ở phù hợp. Khởi đầu tốt đẹp.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#DBEAFE]">
                Bắt đầu tìm kiếm phòng trọ phù hợp cho kỳ học mới hoặc tham gia đồng hành cùng sinh viên với tư cách chủ trọ đối tác.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/rooms"
                className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-white px-6 text-[14.5px] font-bold text-[#2457D6] transition-colors hover:bg-[#EFF6FF]"
              >
                <Search className="h-4 w-4" />
                <span>Khám phá phòng trọ</span>
              </Link>
              <Link
                to="/partnership"
                className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-white/15 px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-white/25"
              >
                <span>Hợp tác cùng Roomie</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
