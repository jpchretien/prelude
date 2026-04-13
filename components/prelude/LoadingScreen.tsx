'use client'

import { useEffect, useState } from 'react'

const SPRITES = [
  {
    specialty: 'Cardiology',
    color: '#F4736A',
    label: 'Cardiologist',
  },
  {
    specialty: 'Pediatrics',
    color: '#F9A842',
    label: 'Pediatrician',
  },
  {
    specialty: 'Psychiatry',
    color: '#3DBDB5',
    label: 'Psychiatrist',
  },
  {
    specialty: 'Oncology',
    color: '#A78BCA',
    label: 'Oncologist',
  },
  {
    specialty: 'Family Medicine',
    color: '#F9A09A',
    label: 'Family Doctor',
  },
]

const TAGLINES = [
  'Finding your perfect match...',
  'Getting your demo ready...',
  'Almost there...',
  'Meeting your doctor...',
]

function DoctorSprite({ color }: { color: string }) {
  return (
    <svg
      width="120"
      height="140"
      viewBox="0 0 120 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="md-breathe"
    >
      {/* Lab coat body */}
      <path
        d="M20 140 C20 108 36 96 60 96 C84 96 100 108 100 140"
        fill={color}
        opacity="0.3"
      />
      {/* White coat */}
      <path
        d="M30 100 C30 100 40 120 60 120 C80 120 90 100 90 100"
        fill="white"
        opacity="0.9"
      />
      {/* Coat lapels */}
      <path d="M52 98 L60 116 L68 98" fill={color} opacity="0.4" />

      {/* Neck */}
      <rect x="53" y="74" width="14" height="24" rx="7" fill="#FDFAF6" />

      {/* Head */}
      <ellipse cx="60" cy="58" rx="24" ry="26" fill="#FDFAF6" />

      {/* Hair */}
      <ellipse cx="60" cy="35" rx="22" ry="10" fill={color} opacity="0.5" />
      <path d="M38 44 Q36 30 60 28 Q84 30 82 44" fill={color} opacity="0.5" />

      {/* Eyes */}
      <circle cx="51" cy="56" r="3" fill={color} opacity="0.7" />
      <circle cx="69" cy="56" r="3" fill={color} opacity="0.7" />
      {/* Eye shine */}
      <circle cx="52" cy="55" r="1" fill="white" />
      <circle cx="70" cy="55" r="1" fill="white" />

      {/* Eyebrows */}
      <path
        d="M46 49 Q51 46 56 49"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />
      <path
        d="M64 49 Q69 46 74 49"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />

      {/* Nose */}
      <path
        d="M58 60 Q60 65 62 60"
        stroke={color}
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
        opacity="0.4"
      />

      {/* Smile */}
      <path
        d="M50 70 Q60 78 70 70"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />

      {/* Stethoscope */}
      <path
        d="M44 106 Q38 118 44 124 Q50 130 60 128 Q70 130 76 124 Q82 118 76 106"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.8"
      />
      <circle cx="60" cy="128" r="5" fill={color} opacity="0.6" />

      {/* Clipboard hint */}
      <rect x="78" y="110" width="18" height="22" rx="3" fill="white" opacity="0.6" />
      <line x1="81" y1="115" x2="93" y2="115" stroke={color} strokeWidth="1.5" opacity="0.5" />
      <line x1="81" y1="119" x2="93" y2="119" stroke={color} strokeWidth="1.5" opacity="0.5" />
      <line x1="81" y1="123" x2="89" y2="123" stroke={color} strokeWidth="1.5" opacity="0.5" />
    </svg>
  )
}

interface LoadingScreenProps {
  message?: string
}

export default function LoadingScreen({ message }: LoadingScreenProps) {
  const [spriteIndex, setSpriteIndex] = useState(0)
  const [taglineIndex, setTaglineIndex] = useState(0)

  useEffect(() => {
    const spriteInterval = setInterval(() => {
      setSpriteIndex((i) => (i + 1) % SPRITES.length)
    }, 1200)
    const taglineInterval = setInterval(() => {
      setTaglineIndex((i) => (i + 1) % TAGLINES.length)
    }, 2400)
    return () => {
      clearInterval(spriteInterval)
      clearInterval(taglineInterval)
    }
  }, [])

  const current = SPRITES[spriteIndex]

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ backgroundColor: 'var(--md-bg)' }}
    >
      {/* Background blobs */}
      <div
        className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full pointer-events-none md-blob-drift"
        style={{
          background: `radial-gradient(circle, ${current.color}18 0%, transparent 70%)`,
          filter: 'blur(40px)',
        }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, #3DBDB518 0%, transparent 70%)`,
          filter: 'blur(32px)',
          animation: 'md-blob-drift 10s ease-in-out infinite reverse',
        }}
      />

      {/* Sprite */}
      <div className="relative z-10 mb-6">
        <DoctorSprite color={current.color} />
      </div>

      {/* Specialty label */}
      <div
        className="mb-2 text-sm font-semibold uppercase tracking-widest md-slide-up"
        style={{ color: current.color, fontFamily: 'var(--font-plus-jakarta)' }}
        key={`label-${spriteIndex}`}
      >
        {current.label}
      </div>

      {/* Tagline */}
      <p
        className="text-base md-slide-up"
        style={{
          color: 'var(--md-text-secondary)',
          fontFamily: 'var(--font-plus-jakarta)',
        }}
        key={`tag-${taglineIndex}`}
      >
        {message ?? TAGLINES[taglineIndex]}
      </p>

      {/* Dots */}
      <div className="flex gap-1.5 mt-6">
        {SPRITES.map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full transition-all duration-300"
            style={{
              backgroundColor: i === spriteIndex ? current.color : '#E8E0D5',
              transform: i === spriteIndex ? 'scale(1.3)' : 'scale(1)',
            }}
          />
        ))}
      </div>
    </div>
  )
}
