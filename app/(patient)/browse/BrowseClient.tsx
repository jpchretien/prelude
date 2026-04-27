'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import DoctorAvatar from '@/components/prelude/DoctorAvatar'
import { getSpecialtyColor } from '@/lib/specialty'

type Doctor = {
  id: string
  specialty: string | null
  clinic_name: string | null
  location: string | null
  bedside_manner: string | null
  intro_video_url: string | null
  photoSignedUrl: string | null
  verification_status: string | null
  profiles: { full_name: string | null } | null
}

const SPECIALTIES = [
  'Cardiology',
  'Oncology',
  'Psychiatry',
  'Pediatrics',
  'Internal Medicine',
  'Family Medicine',
  'Orthopedics',
  'Neurology',
  'Dermatology',
  'Other',
]

// Soft organic background blobs
function BackgroundBlobs() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {/* Coral blob — top right */}
      <svg
        style={{ position: 'absolute', top: '-120px', right: '-100px', opacity: 0.07 }}
        width="560"
        height="520"
        viewBox="0 0 560 520"
        fill="none"
      >
        <path
          d="M390 45C490 95 565 210 505 335C445 460 275 480 165 408C55 336 25 195 95 115C165 35 290 -5 390 45Z"
          fill="#F4736A"
        />
      </svg>

      {/* Teal blob — bottom left */}
      <svg
        style={{ position: 'absolute', bottom: '-140px', left: '-100px', opacity: 0.07 }}
        width="500"
        height="500"
        viewBox="0 0 500 500"
        fill="none"
      >
        <path
          d="M175 42C300 -10 455 72 475 205C495 338 385 455 262 465C140 475 18 392 8 268C-2 145 50 94 175 42Z"
          fill="#3DBDB5"
        />
      </svg>

      {/* Lavender blob — mid right */}
      <svg
        style={{ position: 'absolute', top: '38%', right: '-60px', opacity: 0.055 }}
        width="300"
        height="300"
        viewBox="0 0 300 300"
        fill="none"
      >
        <path
          d="M145 18C205 8 268 58 278 132C288 206 236 266 162 274C88 282 18 238 8 165C-2 92 85 28 145 18Z"
          fill="#A78BCA"
        />
      </svg>
    </div>
  )
}

// Custom specialty pill dropdown
function SpecialtyDropdown({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const isAll = value === 'All specialties'
  const activeColor = isAll ? '#6B6B6B' : getSpecialtyColor(value)

  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '13px 20px',
          borderRadius: '50px',
          border: `1.5px solid ${isAll ? '#E8E0D5' : activeColor}`,
          backgroundColor: isAll ? 'var(--md-bg)' : `${activeColor}18`,
          color: isAll ? '#6B6B6B' : activeColor,
          fontSize: '14px',
          fontFamily: 'var(--font-plus-jakarta)',
          fontWeight: 600,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          transition: 'background-color 0.2s, border-color 0.2s',
        }}
      >
        {isAll ? 'All specialties' : value}
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s',
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              top: 'calc(100% + 10px)',
              right: 0,
              zIndex: 50,
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              boxShadow: '0 8px 32px rgba(45,45,45,0.13)',
              padding: '14px',
              width: '280px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            {/* All pill */}
            <button
              onClick={() => { onChange('All specialties'); setOpen(false) }}
              style={{
                padding: '6px 16px',
                borderRadius: '50px',
                border: `1.5px solid ${isAll ? '#2D2D2D' : '#E8E0D5'}`,
                backgroundColor: isAll ? '#2D2D2D' : 'transparent',
                color: isAll ? '#fff' : '#6B6B6B',
                fontSize: '13px',
                fontFamily: 'var(--font-plus-jakarta)',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              All
            </button>

            {SPECIALTIES.map((s) => {
              const color = getSpecialtyColor(s)
              const selected = value === s
              return (
                <button
                  key={s}
                  onClick={() => { onChange(s); setOpen(false) }}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '50px',
                    border: `1.5px solid ${color}`,
                    backgroundColor: selected ? color : `${color}18`,
                    color: selected ? '#ffffff' : color,
                    fontSize: '13px',
                    fontFamily: 'var(--font-plus-jakarta)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  {s}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Stagger container + card variants
const gridVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  },
}

function DoctorCard({ doctor }: { doctor: Doctor }) {
  const router = useRouter()
  const color = getSpecialtyColor(doctor.specialty)
  const name = doctor.profiles?.full_name ?? 'Doctor'
  const preview = doctor.bedside_manner
    ? doctor.bedside_manner.slice(0, 80) + (doctor.bedside_manner.length > 80 ? '…' : '')
    : 'Warm, attentive, and patient-centered.'

  return (
    <motion.div
      variants={cardVariants}
      onClick={() => router.push(`/doctor/${doctor.id}`)}
      whileHover={{
        y: -4,
        boxShadow: `0 16px 48px ${color}38`,
        transition: { duration: 0.22 },
      }}
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        boxShadow: `0 8px 32px ${color}1a`,
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        cursor: 'pointer',
      }}
    >
      {/* Avatar + name + specialty */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {doctor.photoSignedUrl ? (
          <img
            src={doctor.photoSignedUrl}
            alt={`Dr. ${name}`}
            width={80}
            height={80}
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
        ) : (
          <DoctorAvatar specialty={doctor.specialty} size={80} />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <h3
              style={{
                fontFamily: 'var(--font-plus-jakarta)',
                fontWeight: 600,
                fontSize: '16px',
                color: 'var(--md-text)',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              Dr. {name}
            </h3>
            {doctor.verification_status === 'verified' && (
              <span
                title="Verified Professional"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: '#72B89A',
                  flexShrink: 0,
                }}
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 5l2 2 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            )}
          </div>
          <span
            style={{
              display: 'inline-block',
              marginTop: '6px',
              padding: '4px 12px',
              borderRadius: '50px',
              backgroundColor: `${color}1a`,
              color: color,
              fontSize: '12px',
              fontFamily: 'var(--font-plus-jakarta)',
              fontWeight: 600,
            }}
          >
            {doctor.specialty ?? 'General'}
          </span>
        </div>
      </div>

      {/* Clinic & location */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {doctor.clinic_name && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: 'var(--md-text-secondary)',
              fontFamily: 'var(--font-plus-jakarta)',
            }}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            {doctor.clinic_name}
          </div>
        )}
        {doctor.location && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: 'var(--md-text-secondary)',
              fontFamily: 'var(--font-plus-jakarta)',
            }}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {doctor.location}
          </div>
        )}
      </div>

      {/* Bedside manner preview */}
      <p
        style={{
          fontSize: '14px',
          color: 'var(--md-text-secondary)',
          fontFamily: 'var(--font-plus-jakarta)',
          lineHeight: 1.55,
          flex: 1,
          margin: 0,
          fontStyle: 'italic',
        }}
      >
        &ldquo;{preview}&rdquo;
      </p>

      {/* Start Demo CTA */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); router.push(`/demo/${doctor.id}`) }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #F4736A, #F9A842)',
          color: '#ffffff',
          borderRadius: '50px',
          padding: '12px 20px',
          fontSize: '14px',
          fontFamily: 'var(--font-plus-jakarta)',
          fontWeight: 600,
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(244,115,106,0.22)',
          width: '100%',
        }}
      >
        Start Demo
      </button>
    </motion.div>
  )
}

export default function BrowseClient({ doctors }: { doctors: Doctor[] }) {
  const [query, setQuery] = useState('')
  const [specialty, setSpecialty] = useState('All specialties')
  const [searchFocused, setSearchFocused] = useState(false)

  const filtered = useMemo(() => {
    return doctors.filter((d) => {
      const name = d.profiles?.full_name?.toLowerCase() ?? ''
      const spec = d.specialty?.toLowerCase() ?? ''
      if (query && !name.includes(query.toLowerCase()) && !spec.includes(query.toLowerCase())) {
        return false
      }
      if (specialty !== 'All specialties' && d.specialty !== specialty) {
        return false
      }
      return true
    })
  }, [doctors, query, specialty])

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <BackgroundBlobs />

      <main style={{ position: 'relative', zIndex: 1 }} className="px-6 py-16">
        <div className="max-w-5xl mx-auto">

          {/* Centered headline */}
          <div style={{ textAlign: 'center', marginBottom: '52px' }}>
            <h1
              style={{
                fontFamily: 'var(--font-lora)',
                fontSize: 'clamp(36px, 5vw, 48px)',
                fontWeight: 600,
                color: 'var(--md-text)',
                marginBottom: '14px',
                lineHeight: 1.18,
              }}
            >
              Find your doctor
            </h1>
            <p
              style={{
                fontFamily: 'var(--font-plus-jakarta)',
                fontSize: '17px',
                color: 'var(--md-text-secondary)',
              }}
            >
              Browse profiles and try a free AI demo before you book.
            </p>
          </div>

          {/* Search bar row */}
          <div
            style={{
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              maxWidth: '680px',
              margin: '0 auto 52px',
            }}
          >
            {/* Pill search input */}
            <div style={{ flex: 1, position: 'relative' }}>
              <svg
                style={{
                  position: 'absolute',
                  left: '18px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#9B9B9B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder="Search by name or specialty..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                style={{
                  width: '100%',
                  padding: '13px 20px 13px 46px',
                  borderRadius: '50px',
                  border: `1.5px solid ${searchFocused ? '#F4736A' : '#E8E0D5'}`,
                  backgroundColor: 'var(--md-bg)',
                  boxShadow: searchFocused
                    ? '0 0 0 4px rgba(244,115,106,0.14)'
                    : '0 2px 8px rgba(45,45,45,0.06)',
                  fontSize: '15px',
                  fontFamily: 'var(--font-plus-jakarta)',
                  color: 'var(--md-text)',
                  outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
              />
            </div>

            {/* Specialty dropdown */}
            <SpecialtyDropdown value={specialty} onChange={setSpecialty} />
          </div>

          {/* Results count */}
          {filtered.length > 0 && (
            <p
              style={{
                textAlign: 'center',
                fontSize: '14px',
                color: 'var(--md-text-secondary)',
                fontFamily: 'var(--font-plus-jakarta)',
                marginBottom: '36px',
              }}
            >
              {filtered.length} doctor{filtered.length === 1 ? '' : 's'} available
            </p>
          )}

          {/* Card grid */}
          {filtered.length > 0 ? (
            <motion.div
              key={`${query}-${specialty}`}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              variants={gridVariants}
              initial="hidden"
              animate="visible"
            >
              {filtered.map((d) => (
                <DoctorCard key={d.id} doctor={d} />
              ))}
            </motion.div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                paddingTop: '80px',
                paddingBottom: '80px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(244,115,106,0.10)',
                  marginBottom: '20px',
                }}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#F4736A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
              </div>
              <p
                style={{
                  fontSize: '18px',
                  fontWeight: 600,
                  fontFamily: 'var(--font-plus-jakarta)',
                  color: 'var(--md-text)',
                  marginBottom: '8px',
                }}
              >
                {doctors.length === 0
                  ? 'No doctors have joined yet'
                  : "We couldn't find anyone matching that"}
              </p>
              <p
                style={{
                  fontSize: '14px',
                  fontFamily: 'var(--font-plus-jakarta)',
                  color: 'var(--md-text-secondary)',
                }}
              >
                {doctors.length === 0
                  ? "Check back soon — we're growing fast."
                  : 'Try broadening your search or clearing the filters.'}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
