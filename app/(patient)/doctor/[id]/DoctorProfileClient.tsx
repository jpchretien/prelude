'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import DoctorAvatar from '@/components/prelude/DoctorAvatar'
import { getSpecialtyColor } from '@/lib/specialty'

export interface DoctorData {
  id: string
  specialty: string | null
  clinic_name: string | null
  location: string | null
  years_in_practice: number | null
  bedside_manner: string | null
  explains_complex_concepts: string | null
  handles_patient_anxiety: string | null
  patient_involvement_philosophy: string | null
  typical_first_appointment: string | null
  hesitant_patient_example: string | null
  patient_departure_feeling: string | null
  videoSignedUrl: string | null
  photoSignedUrl: string | null
  name: string
  verification_status: string | null
}

// Section icon variants
function SectionIcon({ type, color }: { type: string; color: string }) {
  const p = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  switch (type) {
    case 'heart':
      return (
        <svg {...p}>
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      )
    case 'lightbulb':
      return (
        <svg {...p}>
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z" />
        </svg>
      )
    case 'leaf':
      return (
        <svg {...p}>
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      )
    case 'user':
      return (
        <svg {...p}>
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...p}>
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      )
    case 'shield':
      return (
        <svg {...p}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      )
    default:
      return null
  }
}

const SECTIONS: Array<{
  key: keyof DoctorData
  label: string
  icon: string
}> = [
  { key: 'bedside_manner', label: 'About My Approach', icon: 'heart' },
  { key: 'explains_complex_concepts', label: 'How I Explain Things', icon: 'lightbulb' },
  { key: 'handles_patient_anxiety', label: 'Working With Anxiety', icon: 'leaf' },
  { key: 'patient_involvement_philosophy', label: 'Your Role In Your Care', icon: 'user' },
  { key: 'typical_first_appointment', label: 'Your First Appointment', icon: 'calendar' },
  { key: 'hesitant_patient_example', label: 'Building Trust', icon: 'shield' },
]

function StorySection({
  label,
  icon,
  body,
  color,
  index,
  isLast,
}: {
  label: string
  icon: string
  body: string | null
  color: string
  index: number
  isLast: boolean
}) {
  if (!body) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-48px' }}
      transition={{ duration: 0.48, delay: index * 0.04, ease: 'easeOut' }}
      style={{
        paddingBottom: isLast ? 0 : '32px',
        borderBottom: isLast ? 'none' : '1px solid rgba(232,224,213,0.65)',
      }}
    >
      {/* Icon + label */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '14px',
        }}
      >
        <div
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '9px',
            backgroundColor: `${color}1c`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <SectionIcon type={icon} color={color} />
        </div>
        <span
          style={{
            fontSize: '11px',
            fontFamily: 'var(--font-plus-jakarta)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: color,
          }}
        >
          {label}
        </span>
      </div>

      {/* Body text */}
      <p
        style={{
          fontSize: '16px',
          fontFamily: 'var(--font-plus-jakarta)',
          color: 'var(--md-text)',
          lineHeight: 1.78,
          margin: 0,
        }}
      >
        {body}
      </p>
    </motion.div>
  )
}

export default function DoctorProfileClient({ doctor }: { doctor: DoctorData }) {
  const color = getSpecialtyColor(doctor.specialty)
  // Use last name or full name for possessive in heading
  const firstName = doctor.name.split(' ').slice(-1)[0] ?? doctor.name

  const visibleSections = SECTIONS.filter((s) => !!doctor[s.key])

  return (
    <main className="flex-1 px-6 pt-16 pb-12">
      <div className="max-w-5xl mx-auto">

        {/* Back link */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.32 }}
        >
          <Link
            href="/browse"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '40px',
              fontSize: '14px',
              fontFamily: 'var(--font-plus-jakarta)',
              color: 'var(--md-text-secondary)',
              textDecoration: 'none',
            }}
            className="hover:opacity-70 transition-opacity"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to browse
          </Link>
        </motion.div>

        {/* Two-column layout */}
        <div className="flex flex-col lg:flex-row gap-10 items-start">

          {/* ── LEFT COLUMN ─────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: 'easeOut' }}
            className="w-full lg:w-72 xl:w-80"
            style={{ flexShrink: 0 }}
          >
            <div
              style={{
                position: 'sticky',
                top: '88px',
                borderRadius: '24px',
                // Soft specialty-colored gradient behind the whole left column
                background: `linear-gradient(168deg, ${color}26 0%, ${color}0e 52%, transparent 100%)`,
                padding: '36px 28px 32px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {/* Avatar 160px */}
              {doctor.photoSignedUrl ? (
                <img
                  src={doctor.photoSignedUrl}
                  alt={`Dr. ${doctor.name}`}
                  width={160}
                  height={160}
                  style={{
                    width: 160,
                    height: 160,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />
              ) : (
                <DoctorAvatar specialty={doctor.specialty} size={160} />
              )}

              {/* Name — Lora 36px */}
              <h1
                style={{
                  fontFamily: 'var(--font-lora)',
                  fontSize: '36px',
                  fontWeight: 600,
                  color: 'var(--md-text)',
                  marginTop: '22px',
                  marginBottom: '0',
                  textAlign: 'center',
                  lineHeight: 1.18,
                }}
              >
                Dr. {doctor.name}
              </h1>

              {/* Specialty badge */}
              <span
                style={{
                  display: 'inline-block',
                  marginTop: '12px',
                  padding: '5px 18px',
                  borderRadius: '50px',
                  backgroundColor: `${color}22`,
                  color: color,
                  fontSize: '13px',
                  fontFamily: 'var(--font-plus-jakarta)',
                  fontWeight: 600,
                }}
              >
                {doctor.specialty ?? 'General Practice'}
              </span>

              {/* Verified badge */}
              {doctor.verification_status === 'verified' && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    marginTop: '8px',
                    marginBottom: '24px',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    background: '#EFF8F4',
                    border: '1.5px solid #72B89A40',
                    color: '#72B89A',
                    fontSize: '12px',
                    fontFamily: 'var(--font-plus-jakarta)',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <circle cx="6" cy="6" r="6" fill="#72B89A" />
                    <path d="M3 6l2 2 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Verified Professional
                </div>
              )}

              {/* Clinic / location / years */}
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '9px',
                  marginBottom: '28px',
                }}
              >
                {doctor.clinic_name && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '14px',
                      color: 'var(--md-text-secondary)',
                      fontFamily: 'var(--font-plus-jakarta)',
                    }}
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={color}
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
                      gap: '8px',
                      fontSize: '14px',
                      color: 'var(--md-text-secondary)',
                      fontFamily: 'var(--font-plus-jakarta)',
                    }}
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={color}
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
                {doctor.years_in_practice && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '14px',
                      color: 'var(--md-text-secondary)',
                      fontFamily: 'var(--font-plus-jakarta)',
                    }}
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={color}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flexShrink: 0 }}
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {doctor.years_in_practice} years in practice
                  </div>
                )}
              </div>

              {/* Start Demo — coral pill, full width, large */}
              <Link
                href={`/demo/${doctor.id}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                  color: '#ffffff',
                  borderRadius: '50px',
                  padding: '15px 24px',
                  fontSize: '16px',
                  fontFamily: 'var(--font-plus-jakarta)',
                  fontWeight: 700,
                  textDecoration: 'none',
                  boxShadow: '0 6px 22px rgba(244,115,106,0.30)',
                  marginBottom: '20px',
                }}
                className="hover:-translate-y-0.5 transition-transform"
              >
                Start Demo
              </Link>

              {/* Intro video — warm rounded card */}
              {doctor.videoSignedUrl && (
                <div
                  style={{
                    width: '100%',
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    boxShadow: `0 6px 24px ${color}1e`,
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ padding: '12px 16px 8px' }}>
                    <p
                      style={{
                        fontSize: '11px',
                        fontFamily: 'var(--font-plus-jakarta)',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.09em',
                        color: 'var(--md-text-secondary)',
                        margin: 0,
                      }}
                    >
                      Introduction
                    </p>
                  </div>
                  <video
                    src={doctor.videoSignedUrl}
                    controls
                    style={{ width: '100%', display: 'block' }}
                  />
                </div>
              )}
            </div>
          </motion.div>

          {/* ── RIGHT COLUMN ────────────────────────────────── */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.14 }}
              style={{
                fontFamily: 'var(--font-lora)',
                fontSize: '26px',
                fontWeight: 600,
                color: 'var(--md-text)',
                marginBottom: '36px',
                lineHeight: 1.3,
              }}
            >
              In Dr. {firstName}&apos;s own words
            </motion.h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              {visibleSections.map((s, i) => (
                <StorySection
                  key={s.key}
                  label={s.label}
                  icon={s.icon}
                  body={doctor[s.key] as string | null}
                  color={color}
                  index={i}
                  isLast={i === visibleSections.length - 1}
                />
              ))}
            </div>
          </div>

        </div>
      </div>
    </main>
  )
}
