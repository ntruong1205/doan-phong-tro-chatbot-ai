import { Heart, PhoneCall, Search } from 'lucide-react'
import { SectionHeader } from '../../components/common/SectionHeader'

const STEPS = [
  {
    number: '01',
    title: 'Tìm phòng',
    description: 'Lọc theo khu vực, ngân sách và tiện ích phù hợp với nhu cầu học tập.',
    Icon: Search,
  },
  {
    number: '02',
    title: 'Lưu phòng',
    description: 'Giữ lại những lựa chọn ưng ý để dễ dàng so sánh trước khi quyết định.',
    Icon: Heart,
  },
  {
    number: '03',
    title: 'Liên hệ chủ trọ',
    description: 'Trao đổi trực tiếp và hẹn lịch xem phòng rõ ràng, an tâm.',
    Icon: PhoneCall,
  },
] as const

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-white py-14 sm:py-16">
      <div className="roomie-container">
        <div data-aos="fade-up">
          <SectionHeader
            eyebrow="Hướng dẫn sử dụng"
            title={
              <>
                Ba bước đến{' '}
                <span className="text-[#2457D6]">ngôi nhà tiếp theo.</span>
              </>
            }
          />
        </div>

        <div
          data-aos="fade-up"
          data-aos-delay="60"
          className="mt-10 grid gap-8 border-t border-[#F1F5F9] pt-8 sm:grid-cols-3"
        >
          {STEPS.map(({ number, title, description, Icon }) => (
            <article key={number} className="flex flex-col">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EFF6FF] text-[#2457D6]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[13px] font-extrabold tracking-[0.06em] text-[#2457D6]">
                  {number}
                </span>
              </div>

              <h3 className="mt-5 text-[17px] font-bold tracking-[-0.01em] text-[#0F172A]">
                {title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
