'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type DoctorRow = {
  id: string
  npi_number: string | null
  specialty: string | null
  clinic_name: string | null
  location: string | null
  verification_status: string
  onboarding_completed_at: string | null
  profiles: { full_name: string | null } | null
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#F9A842',
  in_review: '#5B9BD5',
  verified: '#72B89A',
  rejected: '#F4736A',
}

export default function AdminVerificationClient({ doctors }: { doctors: DoctorRow[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function act(doctorId: string, action: 'approve' | 'reject') {
    setLoading(doctorId + action)
    setError(null)
    const res = await fetch('/api/admin/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doctorId, action }),
    })
    if (!res.ok) {
      const { error: msg } = await res.json()
      setError(msg ?? 'Something went wrong')
    } else {
      router.refresh()
    }
    setLoading(null)
  }

  if (doctors.length === 0) {
    return (
      <p style={{ color: '#6B6B6B', fontSize: '0.95rem' }}>
        No profiles pending review. All caught up.
      </p>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {error && (
        <p style={{ color: '#F4736A', fontSize: '0.9rem' }}>{error}</p>
      )}
      {doctors.map((doc) => {
        const name = doc.profiles?.full_name ?? 'Unknown'
        const statusColor = STATUS_COLORS[doc.verification_status] ?? '#B0A89E'
        return (
          <div
            key={doc.id}
            style={{
              background: '#FDFAF6',
              border: '1.5px solid #E8E0D5',
              borderRadius: '14px',
              padding: '20px 24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <p style={{ fontWeight: 700, fontSize: '1rem', color: '#2D2D2D' }}>{name}</p>
                <p style={{ fontSize: '0.85rem', color: '#6B6B6B', marginTop: '2px' }}>
                  {doc.specialty} · {doc.clinic_name} · {doc.location}
                </p>
                <p style={{ fontSize: '0.8rem', color: '#B0A89E', marginTop: '4px' }}>
                  NPI: {doc.npi_number ?? '—'} · Submitted: {doc.onboarding_completed_at ? new Date(doc.onboarding_completed_at).toLocaleDateString() : '—'}
                </p>
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                  color: statusColor,
                  background: statusColor + '18',
                  borderRadius: '999px',
                  padding: '4px 10px',
                  whiteSpace: 'nowrap',
                }}
              >
                {doc.verification_status.replace('_', ' ')}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button
                disabled={loading !== null}
                onClick={() => act(doc.id, 'approve')}
                style={{
                  background: 'linear-gradient(135deg, #72B89A, #5BA882)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '8px 20px',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: loading !== null ? 'not-allowed' : 'pointer',
                  opacity: loading !== null ? 0.6 : 1,
                }}
              >
                {loading === doc.id + 'approve' ? 'Approving…' : 'Approve'}
              </button>
              <button
                disabled={loading !== null}
                onClick={() => act(doc.id, 'reject')}
                style={{
                  background: 'linear-gradient(135deg, #F4736A, #e05c53)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '8px 20px',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: loading !== null ? 'not-allowed' : 'pointer',
                  opacity: loading !== null ? 0.6 : 1,
                }}
              >
                {loading === doc.id + 'reject' ? 'Rejecting…' : 'Reject'}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
