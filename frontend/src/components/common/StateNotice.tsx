import type { ReactNode } from 'react'
import { AlertCircle, Inbox, Loader2, ServerOff } from 'lucide-react'

export type NoticeVariant = 'loading' | 'empty' | 'error' | 'unavailable' | 'info'

interface StateNoticeProps {
  variant: NoticeVariant
  title: string
  description: string
  action?: ReactNode
}

const variantStyles: Record<NoticeVariant, { iconBg: string; iconColor: string; Icon: typeof Inbox }> = {
  loading: {
    iconBg: 'bg-[#EFF6FF]',
    iconColor: 'text-[#2457D6]',
    Icon: Loader2,
  },
  empty: {
    iconBg: 'bg-[#EFF6FF]',
    iconColor: 'text-[#2457D6]',
    Icon: Inbox,
  },
  error: {
    iconBg: 'bg-[#FEE2E2]',
    iconColor: 'text-[#B91C1C]',
    Icon: AlertCircle,
  },
  unavailable: {
    iconBg: 'bg-[#FEF3C7]',
    iconColor: 'text-[#B45309]',
    Icon: ServerOff,
  },
  info: {
    iconBg: 'bg-[#EFF6FF]',
    iconColor: 'text-[#2457D6]',
    Icon: Inbox,
  },
}

export function StateNotice({ variant, title, description, action }: StateNoticeProps) {
  const { iconBg, iconColor, Icon } = variantStyles[variant]

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className="flex flex-col items-start justify-between gap-4 rounded-[16px] bg-[#F8FAFC] px-6 py-6 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3.5 sm:items-center">
        <div
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg} ${iconColor}`}
        >
          <Icon className={`h-5 w-5 ${variant === 'loading' ? 'animate-spin' : ''}`} />
        </div>
        <div>
          <h3 className="text-[15.5px] font-bold tracking-[-0.01em] text-[#0F172A]">{title}</h3>
          <p className="mt-0.5 max-w-[560px] text-[13.5px] leading-relaxed text-[#64748B]">
            {description}
          </p>
        </div>
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2.5">{action}</div> : null}
    </div>
  )
}
