import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PageTransition from '@/components/prelude/PageTransition'

const STATUS_CONFIG = {
  pending: {
    label: 'Verification Pending',
    message: 'Your profile is being verified.',
    detail: 'We\'ll review your credentials shortly and notify you once confirmed.',
    color: '#F9A842',
    bg: '#FFF8EC',
  },
  in_review: {
    label: 'Under Review',
    message: 'Our team is reviewing your credentials.',
    detail: 'This usually takes 1–2 business days. We\'ll reach out if we need anything.',
    color: '#5B9BD5',
    bg: '#EEF5FC',
  },
  verified: {
    label: 'Verified Professional',
    message: 'Your profile is live and visible to patients.',
    detail: 'Patients can now browse your profile and start a demo.',
    color: '#72B89A',
    bg: '#EFF8F4',
  },
  rejected: {
    label: 'Verification Failed',
    message: 'We couldn\'t verify your credentials.',
    detail: 'Please contact support at support@prelude.studio so we can help.',
    color: '#F4736A',
    bg: '#FEF2F1',
  },
} as const

type StatusKey = keyof typeof STATUS_CONFIG

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'doctor') redirect('/browse')

  const { data: doctorProfile } = await supabase
    .from('doctor_profiles')
    .select('verification_status')
    .eq('user_id', user.id)
    .maybeSingle()

  const statusKey = (doctorProfile?.verification_status ?? 'pending') as StatusKey
  const config = STATUS_CONFIG[statusKey] ?? STATUS_CONFIG.pending

  return (
    <PageTransition>
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif',
          background: 'var(--md-bg, #FAF7F2)',
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: '480px' }}>
          {/* Status badge */}
          <span
            style={{
              display: 'inline-block',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: config.color,
              background: config.bg,
              borderRadius: '999px',
              padding: '5px 14px',
              marginBottom: '20px',
              border: `1.5px solid ${config.color}40`,
            }}
          >
            {statusKey === 'verified' && '✓ '}
            {config.label}
          </span>

          <h1
            style={{
              fontSize: '1.55rem',
              fontWeight: 800,
              color: '#2D2D2D',
              marginBottom: '10px',
              lineHeight: 1.25,
            }}
          >
            {config.message}
          </h1>
          <p style={{ color: '#6B6B6B', fontSize: '0.95rem', lineHeight: 1.6 }}>
            {config.detail}
          </p>
        </div>
      </div>
    </PageTransition>
  )
}
