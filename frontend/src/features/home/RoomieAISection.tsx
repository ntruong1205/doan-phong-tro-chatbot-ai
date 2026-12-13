import { ArrowUpRight, Compass, MessageSquareText, ShieldCheck } from 'lucide-react'
import { RoomieAILogo } from '../../components/chat/RoomieAILogo'

interface RoomieAISectionProps {
  onOpenChatbot: () => void
}

export function RoomieAISection({ onOpenChatbot }: RoomieAISectionProps) {
  return (
    <section id="roomie-ai" className="roomie-container py-8 sm:py-12">
      <div
        data-aos="fade-up"
        className="overflow-hidden rounded-[20px] bg-[#0F172A] p-6 text-white sm:p-10 lg:p-12"
      >
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#93C5FD]">
              <RoomieAILogo tone="soft" size={16} />
              <span>Roomie AI · Sắp ra mắt</span>
            </div>

            <h2 className="mt-5 text-[30px] font-extrabold tracking-[-0.03em] leading-[1.16] text-white sm:text-[38px]">
              Bạn nói nhu cầu.
              <br />
              <span className="text-[#93C5FD]">Roomie tìm phòng.</span>
            </h2>

            <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-[#CBD5E1]">
              Chỉ cần nhắn theo cách tự nhiên về khu vực học tập, ngân sách và tiện nghi mong muốn — trợ lý sẽ thu hẹp lựa chọn giúp bạn.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenChatbot}
                className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-[#2457D6] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
              >
                <span>Mở Roomie AI</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="rounded-[16px] bg-white/[0.06] p-5 sm:col-span-2">
              <div className="flex items-center gap-2 text-[12px] font-semibold text-[#93C5FD]">
                <MessageSquareText className="h-4 w-4" />
                <span>Ví dụ cách đặt câu hỏi</span>
              </div>
              <p className="mt-3 rounded-[12px] bg-white/[0.06] px-4 py-3 text-[14px] leading-relaxed text-white">
                “Mình cần tìm phòng gần ĐH Bách Khoa, giá dưới 3,5 triệu, có điều hòa và chỗ để xe.”
              </p>
            </div>

            <div className="rounded-[16px] bg-white/[0.06] p-5">
              <Compass className="h-5 w-5 text-[#93C5FD]" />
              <h3 className="mt-3.5 text-[15px] font-bold text-white">Hiểu đúng tiêu chí</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#94A3B8]">
                Hỏi lại gọn gàng nếu bạn cần thu hẹp khu vực hoặc ngân sách.
              </p>
            </div>

            <div className="rounded-[16px] bg-[#EFF6FF] p-5 text-[#0F172A]">
              <ShieldCheck className="h-5 w-5 text-[#2457D6]" />
              <h3 className="mt-3.5 text-[15px] font-bold text-[#0F172A]">
                Gợi ý dựa trên tin đăng thực tế
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569]">
                Chỉ đề xuất những phòng đã được kiểm duyệt và đang còn trống.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
