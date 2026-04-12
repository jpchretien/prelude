'use client'

import { getSpecialtyColor } from '@/lib/specialty'

interface DoctorAvatarProps {
  specialty: string | null | undefined
  size?: number
}

// Simple illustrated doctor SVG avatar per specialty
export default function DoctorAvatar({ specialty, size = 80 }: DoctorAvatarProps) {
  const color = getSpecialtyColor(specialty)
  const r = size / 2

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ borderRadius: '50%', flexShrink: 0 }}
    >
      {/* Background circle */}
      <circle cx="40" cy="40" r="40" fill={color} opacity="0.15" />

      {/* Body / coat */}
      <path
        d="M18 72 C18 56 28 50 40 50 C52 50 62 56 62 72"
        fill={color}
        opacity="0.7"
      />

      {/* White coat lapels */}
      <path
        d="M34 52 L40 62 L46 52"
        fill="white"
        opacity="0.9"
      />

      {/* Head */}
      <ellipse cx="40" cy="34" rx="13" ry="15" fill={color} opacity="0.5" />
      <ellipse cx="40" cy="34" rx="11" ry="13" fill="#FDFAF6" />

      {/* Hair */}
      <ellipse cx="40" cy="23" rx="11" ry="5" fill={color} opacity="0.6" />

      {/* Eyes */}
      <circle cx="35" cy="33" r="1.5" fill={color} opacity="0.8" />
      <circle cx="45" cy="33" r="1.5" fill={color} opacity="0.8" />

      {/* Smile */}
      <path
        d="M35 39 Q40 43 45 39"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.8"
      />

      {/* Stethoscope hint */}
      <path
        d="M34 54 Q32 60 36 62 Q40 64 44 62 Q48 60 46 54"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
    </svg>
  )
}
