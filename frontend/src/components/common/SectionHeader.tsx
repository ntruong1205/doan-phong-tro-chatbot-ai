import type { ReactNode } from 'react'

interface SectionHeaderProps {
  eyebrow: string
  title: ReactNode
  description?: string
  action?: ReactNode
  align?: 'left' | 'between'
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = 'between',
}: SectionHeaderProps) {
  return (
    <div
      className={
        align === 'between'
          ? 'flex flex-col gap-4 md:flex-row md:items-end md:justify-between'
          : 'max-w-[640px]'
      }
    >
      <div>
        <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#2457D6]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2457D6]" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] leading-[1.18] text-[#0F172A] sm:text-[34px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-2.5 max-w-[540px] text-[15px] leading-relaxed text-[#475569]">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
