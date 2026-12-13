import type { ReactNode } from 'react'
import { AlertCircle, Clock, Inbox, Loader2, RefreshCw } from 'lucide-react'

export function PortalPageHeader({
  title,
  description,
  actions,
  compact = false,
}: {
  title: string
  description: string
  actions?: ReactNode
  compact?: boolean
}) {
  return (
    <header
      className={`flex flex-col gap-3.5 rounded-[18px] border border-[#E2E8F0]/75 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center sm:justify-between ${
        compact ? 'px-5 py-4 sm:px-6 sm:py-5' : 'p-5 sm:p-6'
      }`}
    >
      <div className="min-w-0">
        <h1
          className={`font-extrabold tracking-[-0.03em] leading-[1.2] text-[#0F172A] ${
            compact ? 'text-[23px] sm:text-[26px]' : 'text-[26px] sm:text-[30px]'
          }`}
        >
          {title}
        </h1>
        <p
          className={`max-w-[640px] leading-[1.55] text-[#64748B] ${
            compact ? 'mt-1 text-[14px]' : 'mt-1.5 text-[14.5px]'
          }`}
        >
          {description}
        </p>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div> : null}
    </header>
  )
}

export function PortalContentCard({
  title,
  subtitle,
  action,
  children,
  className = '',
  compact = false,
}: {
  title?: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  compact?: boolean
}) {
  return (
    <section
      className={`rounded-[18px] border border-[#E2E8F0]/75 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.03)] ${
        compact ? 'p-5' : 'p-6'
      } ${className}`}
    >
      {title || action ? (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title ? (
              <h2 className="text-[17px] font-bold tracking-[-0.01em] leading-[1.35] text-[#0F172A]">
                {title}
              </h2>
            ) : null}
            {subtitle ? (
              <p className="mt-1 text-[13.5px] leading-[1.5] text-[#64748B]">{subtitle}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

export type PortalBlockState = 'loading' | 'empty' | 'error' | 'unavailable'

export function PortalStatusBlock({
  state,
  title,
  description,
  action,
  onRetry,
}: {
  state: PortalBlockState
  title: string
  description: string
  action?: ReactNode
  onRetry?: () => void
}) {
  const iconConfig = {
    loading: { bg: 'bg-[#EFF6FF]', color: 'text-[#2457D6]', Icon: Loader2 },
    empty: { bg: 'bg-[#EFF6FF]', color: 'text-[#2457D6]', Icon: Inbox },
    error: { bg: 'bg-[#FEE2E2]', color: 'text-[#B91C1C]', Icon: AlertCircle },
    unavailable: { bg: 'bg-[#EFF6FF]', color: 'text-[#2457D6]', Icon: Clock },
  }[state]

  const Icon = iconConfig.Icon

  return (
    <div
      role={state === 'error' ? 'alert' : 'status'}
      className="flex flex-col items-start justify-between gap-4 rounded-[18px] border border-[#E2E8F0]/75 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center sm:p-6"
    >
      <div className="flex items-start gap-3.5 sm:items-center">
        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconConfig.bg} ${iconConfig.color}`}
        >
          <Icon className={`h-5 w-5 ${state === 'loading' ? 'animate-spin' : ''}`} />
        </span>
        <div>
          <h2 className="text-[16px] font-bold leading-[1.35] text-[#0F172A]">{title}</h2>
          <p className="mt-0.5 max-w-[540px] text-[14px] leading-[1.6] text-[#64748B]">
            {description}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        {state === 'error' && onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[#2457D6] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3]"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Thử lại</span>
          </button>
        ) : null}
        {action}
      </div>
    </div>
  )
}
