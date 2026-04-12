'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import DoctorAvatar from '@/components/medemo/DoctorAvatar'
import { getSpecialtyColor } from '@/lib/specialty'

type Doctor = {
  id: string
  specialty: string | null
  clinic_name: string | null
  location: string | null
  bedside_manner: string | null
  intro_video_url: string | null
  profiles: { full_name: string | null } | null
}

const SPECIALTIES = [
  'All specialties',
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

function DoctorCard({ doctor }: { doctor: Doctor }) {
  const color = getSpecialtyColor(doctor.specialty)
  const name = doctor.profiles?.full_name ?? 'Doctor'
  const preview = doctor.bedside_manner
    ? doctor.bedside_manner.slice(0, 80) + (doctor.bedside_manner.length > 80 ? '…' : '')
    : 'Warm, attentive, and patient-centered.'

  return (
    <div
      className="flex flex-col gap-5 p-6 transition-all duration-300 hover:-translate-y-1 group"
      style={{
        backgroundColor: 'var(--md-surface)',
        borderRadius: '20px',
        boxShadow: '0 8px 32px rgba(244,115,106,0.08)',
      }}
    >
      {/* Header row */}
      <div className="flex items-center gap-4">
        <DoctorAvatar specialty={doctor.specialty} size={72} />
        <div className="flex-1 min-w-0">
          <h3
            className="font-semibold text-base truncate"
            style={{ color: 'var(--md-text)', fontFamily: 'var(--font-plus-jakarta)' }}
          >
            Dr. {name}
          </h3>
          {/* Specialty badge */}
          <span
            className="inline-block text-xs font-semibold px-3 py-1 rounded-full mt-1"
            style={{
              backgroundColor: `${color}18`,
              color: color,
              fontFamily: 'var(--font-plus-jakarta)',
            }}
          >
            {doctor.specialty ?? 'General'}
          </span>
        </div>
      </div>

      {/* Clinic & location */}
      <div className="flex flex-col gap-1">
        {doctor.clinic_name && (
          <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            {doctor.clinic_name}
          </div>
        )}
        {doctor.location && (
          <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {doctor.location}
          </div>
        )}
      </div>

      {/* Bedside manner preview */}
      <p
        className="text-sm leading-relaxed flex-1"
        style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
      >
        &ldquo;{preview}&rdquo;
      </p>

      {/* CTAs */}
      <div className="flex gap-3">
        <Link
          href={`/demo/${doctor.id}`}
          className="flex-1 inline-flex items-center justify-center transition-all hover:-translate-y-0.5 text-sm font-semibold"
          style={{
            background: 'linear-gradient(135deg, #F4736A, #F9A842)',
            color: '#fff',
            borderRadius: '20px',
            padding: '10px 16px',
            fontFamily: 'var(--font-plus-jakarta)',
            textDecoration: 'none',
            boxShadow: '0 4px 16px rgba(244,115,106,0.20)',
          }}
        >
          Start Demo
        </Link>
        <Link
          href={`/doctor/${doctor.id}`}
          className="inline-flex items-center justify-center transition-all hover:-translate-y-0.5 text-sm font-semibold"
          style={{
            backgroundColor: 'transparent',
            color: 'var(--md-teal)',
            border: '1.5px solid var(--md-teal)',
            borderRadius: '20px',
            padding: '10px 16px',
            fontFamily: 'var(--font-plus-jakarta)',
            textDecoration: 'none',
          }}
        >
          View profile
        </Link>
      </div>
    </div>
  )
}

export default function BrowseClient({ doctors }: { doctors: Doctor[] }) {
  const [query, setQuery] = useState('')
  const [specialty, setSpecialty] = useState('All specialties')
  const [location, setLocation] = useState('')

  const filtered = useMemo(() => {
    return doctors.filter((d) => {
      const name = d.profiles?.full_name?.toLowerCase() ?? ''
      const spec = d.specialty?.toLowerCase() ?? ''
      const loc = d.location?.toLowerCase() ?? ''

      if (query && !name.includes(query.toLowerCase()) && !spec.includes(query.toLowerCase())) {
        return false
      }
      if (specialty !== 'All specialties' && d.specialty !== specialty) {
        return false
      }
      if (location && !loc.includes(location.toLowerCase())) {
        return false
      }
      return true
    })
  }, [doctors, query, specialty, location])

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--md-bg)',
    border: '1.5px solid var(--md-border)',
    borderRadius: '10px',
    padding: '10px 14px',
    fontSize: '14px',
    fontFamily: 'var(--font-plus-jakarta)',
    color: 'var(--md-text)',
    outline: 'none',
    width: '100%',
  }

  return (
    <main className="flex-1 px-6 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1
            className="mb-2"
            style={{
              fontFamily: 'var(--font-lora)',
              fontSize: '36px',
              fontWeight: 600,
              color: 'var(--md-text)',
            }}
          >
            Find your doctor
          </h1>
          <p
            style={{
              fontFamily: 'var(--font-plus-jakarta)',
              fontSize: '16px',
              color: 'var(--md-text-secondary)',
            }}
          >
            Browse profiles and try a free AI demo before you book.
          </p>
        </div>

        {/* Search bar */}
        <div
          className="flex flex-col md:flex-row gap-3 mb-10 p-4 rounded-[16px]"
          style={{
            backgroundColor: 'var(--md-surface)',
            boxShadow: '0 4px 20px rgba(244,115,106,0.08)',
          }}
        >
          {/* Text search */}
          <div className="flex-1 relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6B6B6B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search by name or specialty"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ ...inputStyle, paddingLeft: '36px' }}
            />
          </div>

          {/* Specialty filter */}
          <div className="md:w-48">
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              style={inputStyle}
            >
              {SPECIALTIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Location filter */}
          <div className="md:w-48 relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6B6B6B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <input
              type="text"
              placeholder="City or state"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              style={{ ...inputStyle, paddingLeft: '36px' }}
            />
          </div>
        </div>

        {/* Results count */}
        <div
          className="mb-6 text-sm"
          style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
        >
          {filtered.length === 0
            ? ''
            : `${filtered.length} doctor${filtered.length === 1 ? '' : 's'} available`}
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((d) => (
              <DoctorCard key={d.id} doctor={d} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-5"
              style={{ backgroundColor: 'rgba(244,115,106,0.10)' }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#F4736A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </div>
            <p
              className="text-lg font-semibold mb-2"
              style={{ color: 'var(--md-text)', fontFamily: 'var(--font-plus-jakarta)' }}
            >
              {doctors.length === 0
                ? 'No doctors have joined yet'
                : "We couldn't find anyone matching that"}
            </p>
            <p
              className="text-sm"
              style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
            >
              {doctors.length === 0
                ? "Check back soon — we're growing fast."
                : 'Try broadening your search or clearing the filters.'}
            </p>
          </div>
        )}
      </div>
    </main>
  )
}
