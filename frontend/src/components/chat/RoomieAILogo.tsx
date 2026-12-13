interface RoomieAILogoProps {
  size?: number
  tone?: 'brand' | 'inverse' | 'soft'
  className?: string
}

const TONE_PALETTE = {
  brand: {
    primary: '#2457D6',
    accent: '#FFFFFF',
  },
  inverse: {
    primary: '#FFFFFF',
    accent: '#2457D6',
  },
  soft: {
    primary: '#93C5FD',
    accent: '#0F172A',
  },
} as const

export function RoomieAILogo({
  size = 24,
  tone = 'brand',
  className = '',
}: RoomieAILogoProps) {
  const palette = TONE_PALETTE[tone]

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Roofline */}
      <path
        d="M5 10.75L16 3.25L27 10.75"
        stroke={palette.primary}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Chat bubble head */}
      <path
        d="M6.75 14.25C6.75 12.73 7.98 11.5 9.5 11.5H22.5C24.02 11.5 25.25 12.73 25.25 14.25V21.25C25.25 22.77 24.02 24 22.5 24H13.55L9.35 27.6C8.82 28.05 8 27.67 8 26.97V23.85C7.25 23.52 6.75 22.77 6.75 21.9V14.25Z"
        fill={palette.primary}
      />

      {/* Friendly robot eyes */}
      <circle cx="12.75" cy="17.1" r="1.45" fill={palette.accent} />
      <circle cx="19.25" cy="17.1" r="1.45" fill={palette.accent} />

      {/* Friendly smile */}
      <path
        d="M13.25 20.35C14.35 21.65 17.65 21.65 18.75 20.35"
        stroke={palette.accent}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  )
}
