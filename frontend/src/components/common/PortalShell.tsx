import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

interface PortalShellProps {
  badge: string
  title: string
  description: string
  children?: ReactNode
}

export function PortalShell({ badge, title, description, children }: PortalShellProps) {
  return (
    <section className="roomie-container py-14 sm:py-20">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#2457D6] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Quay lại trang chủ</span>
      </Link>

      <div className="mt-6 rounded-[20px] bg-white p-7 shadow-[0_8px_28px_rgba(15,23,42,0.05)] sm:p-10">
        <span className="inline-flex rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#2457D6]">
          {badge}
        </span>
        <h1 className="mt-4 text-[28px] font-extrabold tracking-[-0.03em] text-[#0F172A] sm:text-[34px]">
          {title}
        </h1>
        <p className="mt-3 max-w-[660px] text-[15px] leading-relaxed text-[#475569]">
          {description}
        </p>

        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  )
}
