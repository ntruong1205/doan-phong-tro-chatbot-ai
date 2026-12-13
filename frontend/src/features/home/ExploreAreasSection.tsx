import { ArrowUpRight, MapPinned } from 'lucide-react'
import { SectionHeader } from '../../components/common/SectionHeader'
import type { AreaSummary } from '../../types/api'

interface ExploreAreasSectionProps {
  areas: AreaSummary[]
  selectedAreaId?: string
  onSelectArea: (areaId: string) => void
}

export function ExploreAreasSection({
  areas,
  selectedAreaId,
  onSelectArea,
}: ExploreAreasSectionProps) {
  if (areas.length === 0) {
    return null
  }

  return (
    <section id="areas" className="roomie-container py-12 sm:py-14">
      <div data-aos="fade-up">
        <SectionHeader
          eyebrow="Khám phá khu vực"
          title={
            <>
              Chọn khu vực.
              <br />
              <span className="text-[#2457D6]">Tìm phòng phù hợp.</span>
            </>
          }
          description="Lọc nhanh phòng trọ quanh những khu vực thuận tiện cho việc học tập và di chuyển của bạn."
        />
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-aos="fade-up" data-aos-delay="60">
        {areas.map((area, index) => {
          const isSelected = selectedAreaId === area.id
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => {
                onSelectArea(isSelected ? '' : area.id)
                document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' })
              }}
              className={`group flex flex-col justify-between rounded-[16px] p-6 text-left transition-all duration-200 ${
                isSelected
                  ? 'bg-[#2457D6] text-white'
                  : 'bg-white text-[#0F172A] hover:-translate-y-0.5 hover:bg-[#EFF6FF]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[11px] font-bold uppercase tracking-[0.08em] ${
                    isSelected ? 'text-[#DBEAFE]' : 'text-[#64748B]'
                  }`}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <MapPinned className={`h-4 w-4 ${isSelected ? 'text-white' : 'text-[#2457D6]'}`} />
              </div>

              <div className="mt-7 flex items-end justify-between gap-3">
                <div>
                  <h3 className="text-[19px] font-extrabold tracking-[-0.02em]">{area.name}</h3>
                  <p
                    className={`mt-1 text-[12.5px] ${
                      isSelected ? 'text-[#DBEAFE]' : 'text-[#64748B]'
                    }`}
                  >
                    {isSelected ? 'Đang lọc khu vực này' : 'Xem phòng tại đây'}
                  </p>
                </div>
                <ArrowUpRight
                  className={`h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                    isSelected ? 'text-white' : 'text-[#2457D6]'
                  }`}
                />
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
