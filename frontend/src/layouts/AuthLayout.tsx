import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RoomieLogo } from '../components/common/RoomieLogo'

interface AuthLayoutProps {
  title: string
  subtitle: string
  size?: 'login' | 'register'
  children: ReactNode
}

export function AuthLayout({
  title,
  subtitle,
  size = 'login',
  children,
}: AuthLayoutProps) {
  const cardWidthClass = size === 'register' ? 'max-w-[500px]' : 'max-w-[450px]'

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#DBEAFE]/75 text-[#0F172A]">
      {/* Subtle geometric background accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#2457D6]/[0.07] blur-3xl" />
        <div className="absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-[#60A5FA]/[0.12] blur-3xl" />
        <svg
          className="absolute inset-0 h-full w-full text-[#2457D6]/[0.045]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="auth-grid" width="44" height="44" patternUnits="userSpaceOnUse">
              <path d="M 44 0 L 0 0 0 44" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#auth-grid)" />
        </svg>
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-[1200px] items-center justify-end px-4 pt-4 sm:px-6 sm:pt-5">
        <Link
          to="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-white/90 px-3.5 text-[13px] font-semibold text-[#334155] shadow-[0_2px_8px_rgba(15,23,42,0.04)] backdrop-blur-sm transition-colors hover:border-[#CBD5E1] hover:bg-white hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Về trang chủ</span>
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-6">
        <div className="mb-4 flex justify-center">
          <RoomieLogo size="lg" />
        </div>

        <section
          className={`w-full ${cardWidthClass} rounded-[22px] border border-[#E2E8F0]/90 bg-white/95 p-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-7`}
        >
          <div className="mb-5 text-center sm:text-left">
            <h1 className="text-[24px] font-extrabold tracking-[-0.03em] leading-tight text-[#0F172A] sm:text-[26px]">
              {title}
            </h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">{subtitle}</p>
          </div>

          {children}
        </section>
      </main>

      <footer className="relative z-10 px-4 py-4 text-center text-[12.5px] text-[#64748B]">
        © 2026 Roomie. Tất cả quyền được bảo lưu.
      </footer>
    </div>
  )
}
