import Link from 'next/link'

interface LogoProps {
  href?: string
  size?: number
}

export default function Logo({ href = '/', size = 36 }: LogoProps) {
  const mark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Speech bubble body — rounded rect */}
      <rect x="1" y="1" width="30" height="25" rx="8" fill="#F4736A" />

      {/* Tail at bottom-left */}
      <path
        d="M5 26 L2 33 L12 26"
        fill="#F4736A"
      />

      {/* Sine wave / pulse line through the middle of the bubble */}
      <path
        d="M4 13.5 C6 13.5 7 10 9 10 C11 10 12 17 14 17 C16 17 17 10 19 10 C21 10 22 17 24 17 C26 17 27 13.5 28 13.5"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )

  const wordmark = (
    <span
      style={{
        fontFamily: 'var(--font-plus-jakarta)',
        fontWeight: 600,
        fontSize: '20px',
        color: '#2D2D2D',
        letterSpacing: '-0.01em',
        lineHeight: 1,
      }}
    >
      Prelude
    </span>
  )

  const inner = (
    <span className="flex items-center gap-2.5">
      {mark}
      {wordmark}
    </span>
  )

  if (!href) return inner

  return (
    <Link href={href} style={{ textDecoration: 'none' }}>
      {inner}
    </Link>
  )
}
