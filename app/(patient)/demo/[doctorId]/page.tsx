import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Navbar from '@/components/prelude/Navbar'
import DemoClient from './DemoClient'
import PageTransition from '@/components/prelude/PageTransition'

interface Props {
  params: Promise<{ doctorId: string }>
}

export default async function DemoPage({ params }: Props) {
  const { doctorId } = await params
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('doctor_profiles')
    .select(`
      id,
      specialty,
      clinic_name,
      location,
      bedside_manner,
      is_published,
      profiles!user_id(full_name)
    `)
    .eq('id', doctorId)
    .single()

  if (error || !data || !data.is_published) {
    notFound()
  }

  const profilesRaw = data.profiles as unknown
  const profileObj = Array.isArray(profilesRaw) ? profilesRaw[0] : profilesRaw
  const name = (profileObj as { full_name: string | null } | null)?.full_name ?? 'Doctor'

  return (
    <PageTransition>
      <div
        style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backgroundColor: 'var(--md-bg)',
        }}
      >
        <Navbar />
        <DemoClient
          doctorId={doctorId}
          doctorName={name}
          specialty={data.specialty ?? 'General Practice'}
          clinicName={data.clinic_name ?? null}
          location={data.location ?? null}
          bedsideManner={data.bedside_manner ?? null}
        />
      </div>
    </PageTransition>
  )
}
