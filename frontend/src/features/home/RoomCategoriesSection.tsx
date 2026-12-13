import { BedDouble, Building2, Home, Users } from 'lucide-react'
import { SectionHeader } from '../../components/common/SectionHeader'

const ROOM_CATEGORIES = [
  {
    title: 'Phòng trọ sinh viên',
    description: 'Gọn gàng, tiết kiệm, gần trường.',
    Icon: Home,
  },
  {
    title: 'Studio khép kín',
    description: 'Riêng tư, sáng thoáng, đủ tiện nghi.',
    Icon: BedDouble,
  },
  {
    title: 'Chung cư mini',
    description: 'An ninh tốt, không gian hiện đại.',
    Icon: Building2,
  },
  {
    title: 'Phòng ở ghép',
    description: 'Chia sẻ chi phí, dễ kết nối bạn mới.',
    Icon: Users,
  },
] as const

export function RoomCategoriesSection() {
  return (
    <section id="categories" className="roomie-container py-10 sm:py-12">
      <div data-aos="fade-up">
        <SectionHeader
          eyebrow="Loại hình phổ biến"
          title={
            <>
              Không gian sống{' '}
              <span className="text-[#2457D6]">đa dạng nhu cầu</span>
            </>
          }
          description="Các nhóm chỗ ở quen thuộc dành cho sinh viên theo từng ngân sách và thói quen sinh hoạt."
        />
      </div>

      <div
        data-aos="fade-up"
        data-aos-delay="60"
        className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {ROOM_CATEGORIES.map(({ title, description, Icon }) => (
          <div
            key={title}
            className="flex items-center gap-3.5 rounded-[14px] bg-white px-4 py-4"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[11px] bg-[#EFF6FF] text-[#2457D6]">
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[15px] font-bold tracking-[-0.01em] text-[#0F172A]">
                {title}
              </h3>
              <p className="mt-0.5 text-[13px] text-[#64748B]">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
