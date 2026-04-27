import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import AdminVerificationClient from './AdminVerificationClient'

const ADMIN_EMAIL = 'jack_attack07@icloud.com'

export default async function AdminVerificationPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.email !== ADMIN_EMAIL) notFound()

  const serviceClient = createServiceRoleClient()

  const { data: doctors } = await serviceClient
    .from('doctor_profiles')
    .select(`
      id,
      npi_number,
      specialty,
      clinic_name,
      location,
      verification_status,
      onboarding_completed_at,
      profiles!user_id(full_name)
    `)
    .in('verification_status', ['pending', 'in_review'])
    .eq('onboarding_completed', true)
    .order('onboarding_completed_at', { ascending: true })

  const rows = (doctors ?? []).map((d) => ({
    id: d.id,
    npi_number: d.npi_number,
    specialty: d.specialty,
    clinic_name: d.clinic_name,
    location: d.location,
    verification_status: d.verification_status,
    onboarding_completed_at: d.onboarding_completed_at,
    profiles: Array.isArray(d.profiles)
      ? (d.profiles[0] as { full_name: string | null } | null) ?? null
      : (d.profiles as unknown as { full_name: string | null } | null),
  }))

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#FAF7F2',
        padding: '48px 24px',
        fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif',
      }}
    >
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <h1
          style={{
            fontSize: '1.6rem',
            fontWeight: 800,
            color: '#2D2D2D',
            marginBottom: '6px',
          }}
        >
          Verification Queue
        </h1>
        <p style={{ color: '#6B6B6B', fontSize: '0.9rem', marginBottom: '32px' }}>
          {rows.length} profile{rows.length !== 1 ? 's' : ''} awaiting review
        </p>
        <AdminVerificationClient doctors={rows} />
      </div>
    </div>
  )
}
