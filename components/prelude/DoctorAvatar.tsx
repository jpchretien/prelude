'use client'

import { useId } from 'react'
import { getSpecialtyColor } from '@/lib/specialty'

interface DoctorAvatarProps {
  specialty: string | null | undefined
  size?: number
  fill?: boolean
}

function SpecialtyDetail({ specialty, color }: { specialty: string | null | undefined; color: string }) {
  switch (specialty) {
    case 'Cardiology':
      return (
        <g>
          {/* Small heart detail — lower right */}
          <path
            d="M54 59 C54 56 57 54.5 59.5 56.5 C62 54.5 65 56 65 59 C65 63.5 59.5 68 59.5 68 C59.5 68 54 63.5 54 59Z"
            fill={color}
            opacity="0.92"
          />
        </g>
      )
    case 'Psychiatry':
      return (
        <g>
          {/* Thought bubble — upper right */}
          <circle cx="57" cy="22" r="3.5" fill="white" opacity="0.82" />
          <circle cx="64" cy="15" r="5" fill="white" opacity="0.82" />
          <circle cx="70" cy="9" r="5.5" fill="white" opacity="0.82" />
          <circle cx="58.5" cy="26.5" r="1.8" fill="white" opacity="0.6" />
          <circle cx="60" cy="30" r="1.1" fill="white" opacity="0.42" />
        </g>
      )
    case 'Pediatrics':
      return (
        <g opacity="0.82">
          {/* Small child figure — lower left */}
          <circle cx="15" cy="57" r="3.8" fill={color} />
          <line x1="15" y1="61" x2="15" y2="71" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M10 65 L15 63 L20 65" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M12 74 L15 70 L18 74" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      )
    case 'Oncology':
      return (
        <g>
          {/* Awareness ribbon — upper right */}
          <path
            d="M64 10 C61 6 57 10 60 14 C61.5 16.5 64 18 64 18 C64 18 66.5 16.5 68 14 C71 10 67 6 64 10Z"
            fill={color}
            opacity="0.88"
          />
          <path d="M61 18 L58 26" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.88" />
          <path d="M67 18 L70 26" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.88" />
        </g>
      )
    case 'Family Medicine':
      return (
        <g opacity="0.82">
          {/* Small house — lower left */}
          <polygon points="11,68 18,61 25,68 25,76 11,76" fill={color} />
          <rect x="15" y="70" width="5" height="6" rx="1" fill="white" opacity="0.88" />
        </g>
      )
    default:
      return null
  }
}

export default function DoctorAvatar({ specialty, size = 80, fill = false }: DoctorAvatarProps) {
  const uid = useId()
  const clipId = `doc-clip-${uid.replace(/:/g, '')}`
  const color = getSpecialtyColor(specialty)

  return (
    <svg
      width={fill ? '100%' : size}
      height={fill ? '100%' : size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="40" cy="40" r="40" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {/* Background circle */}
        <circle cx="40" cy="40" r="40" fill={color} opacity="0.15" />

        {/* Body / white coat */}
        <path d="M18 80 C18 64 28 56 40 56 C52 56 62 64 62 80" fill={color} opacity="0.65" />

        {/* White coat lapels */}
        <path d="M35 58 L40 68 L45 58" fill="white" opacity="0.9" />

        {/* Head shadow */}
        <ellipse cx="40" cy="34" rx="13" ry="15" fill={color} opacity="0.45" />
        {/* Head */}
        <ellipse cx="40" cy="34" rx="11" ry="13" fill="#FDFAF6" />

        {/* Hair */}
        <ellipse cx="40" cy="23" rx="11" ry="5" fill={color} opacity="0.6" />

        {/* Eyes */}
        <circle cx="35.5" cy="33" r="1.5" fill={color} opacity="0.8" />
        <circle cx="44.5" cy="33" r="1.5" fill={color} opacity="0.8" />

        {/* Smile */}
        <path
          d="M36 39 Q40 43.5 44 39"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />

        {/* Stethoscope */}
        <path
          d="M34 60 Q32 66 36 68 Q40 70 44 68 Q48 66 46 60"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />

        {/* Specialty-specific detail */}
        <SpecialtyDetail specialty={specialty} color={color} />
      </g>
    </svg>
  )
}
