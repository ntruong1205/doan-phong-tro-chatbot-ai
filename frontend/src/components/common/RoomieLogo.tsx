import { Link } from 'react-router-dom'

interface RoomieLogoProps {
  tone?: 'dark' | 'light'
  iconOnly?: boolean
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
}

const ICON_SIZE_CLASSES = {
  sm: 'h-8 w-8 rounded-[9px]',
  md: 'h-9 w-9 rounded-[10px]',
  lg: 'h-11 w-11 rounded-[12px]',
} as const

const WORDMARK_SIZE_CLASSES = {
  sm: 'text-[19px]',
  md: 'text-[22px]',
  lg: 'text-[25px]',
} as const

export function RoomieLogoMark({
  tone = 'dark',
  size = 'md',
}: {
  tone?: 'dark' | 'light'
  size?: 'sm' | 'md' | 'lg'
}) {
  const isLight = tone === 'light'
  const svgPx = size === 'lg' ? 24 : size === 'sm' ? 18 : 20

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-[1.03] ${ICON_SIZE_CLASSES[size]} ${
        isLight
          ? 'bg-white text-[#2457D6] shadow-[0_4px_12px_rgba(15,23,42,0.16)]'
          : 'bg-[#2457D6] text-white shadow-[0_4px_12px_rgba(36,87,214,0.24)]'
      }`}
    >
      <svg
        width={svgPx}
        height={svgPx}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Minimalist geometric roof + R monogram */}
        <path
          d="M4.25 10.25L12 4.25L19.75 10.25"
          stroke="currentColor"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 19.25V11.25H13.4C15.55 11.25 16.95 12.4 16.95 14.15C16.95 15.65 15.9 16.75 14.2 17L17.25 19.25"
          stroke="currentColor"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="18.75"
          cy="5.25"
          r="1.35"
          fill={isLight ? '#2457D6' : '#93C5FD'}
        />
      </svg>
    </span>
  )
}

export function RoomieLogo({
  tone = 'dark',
  iconOnly = false,
  size = 'md',
  onClick,
}: RoomieLogoProps) {
  const isLight = tone === 'light'

  return (
    <Link
      to="/"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 select-none"
      aria-label="Roomie — Trang chủ"
    >
      <RoomieLogoMark tone={tone} size={size} />
      {!iconOnly ? (
        <span
          className={`font-extrabold tracking-[-0.035em] leading-none ${WORDMARK_SIZE_CLASSES[size]} ${
            isLight ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          roomie
          <span className={isLight ? 'text-[#93C5FD]' : 'text-[#2457D6]'}>.</span>
        </span>
      ) : null}
    </Link>
  )
}
