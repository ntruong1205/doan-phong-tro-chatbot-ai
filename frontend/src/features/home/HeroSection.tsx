import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import heroStudentImg from '../../assets/roomie-hero-student.jpg'
import { RoomieAILogo } from '../../components/chat/RoomieAILogo'

interface HeroSectionProps {
  onOpenChatbot: () => void
}

export function HeroSection({ onOpenChatbot }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-white pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-gradient-to-b from-[#EFF6FF]/70 to-transparent"
        aria-hidden="true"
      />

      <div className="roomie-container relative grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
        <div data-aos="fade-up">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#2457D6]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2457D6]" aria-hidden="true" />
            <span>Dành cho sinh viên Việt Nam</span>
          </div>

          <h1 className="mt-5 text-[38px] font-extrabold tracking-[-0.035em] leading-[1.12] text-[#0F172A] sm:text-[48px] lg:text-[56px]">
            Tìm đúng phòng.
            <br />
            <span className="text-[#2457D6]">An tâm học tập.</span>
          </h1>

          <p className="mt-5 max-w-[460px] text-[16px] leading-[1.7] text-[#475569] sm:text-[17px]">
            Khám phá những căn phòng trọ sáng thoáng, minh bạch thông tin và phù hợp với nhịp sống sinh viên của bạn.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#rooms"
              className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-[#2457D6] px-6 text-[14.5px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1D46B3]"
            >
              <span>Khám phá phòng</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onOpenChatbot}
              className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-[#EFF6FF] px-5 text-[14.5px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
            >
              <RoomieAILogo tone="brand" size={18} />
              <span>Hỏi Roomie AI</span>
            </button>
          </div>
        </div>

        <div className="relative" data-aos="fade-up" data-aos-delay="80">
          <div className="overflow-hidden rounded-[18px] bg-[#EFF6FF]">
            <img
              src={heroStudentImg}
              alt="Sinh viên Việt Nam học tập thoải mái trong không gian phòng trọ sáng thoáng"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div className="mt-3 inline-flex items-center gap-2.5 rounded-[12px] bg-white/95 px-4 py-2.5 shadow-[0_6px_20px_rgba(15,23,42,0.06)] backdrop-blur-sm sm:absolute sm:bottom-4 sm:left-4 sm:mt-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#EFF6FF] text-[#2457D6]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="text-[13px] font-semibold text-[#0F172A]">
              Tin đăng được kiểm duyệt rõ ràng
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
