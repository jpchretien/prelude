import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/prelude/Navbar'
import BrowseClient from './BrowseClient'
import PageTransition from '@/components/prelude/PageTransition'

type DoctorRow = {
  id: string
  specialty: string | null
  clinic_name: string | null
  location: string | null
  bedside_manner: string | null
  intro_video_url: string | null
  profiles: { full_name: string | null } | null
}

export default async function BrowsePage() {
  const supabase = await createClient()

  const { data: doctors } = await supabase
    .from('doctor_profiles')
    .select(`
      id,
      specialty,
      clinic_name,
      location,
      bedside_manner,
      intro_video_url,
      profiles!user_id(full_name)
    `)
    .eq('is_published', true)
    .eq('onboarding_completed', true)

  const safeDocts: DoctorRow[] = (doctors ?? []).map((d) => ({
    id: d.id,
    specialty: d.specialty,
    clinic_name: d.clinic_name,
    location: d.location,
    bedside_manner: d.bedside_manner,
    intro_video_url: d.intro_video_url,
    profiles: Array.isArray(d.profiles)
      ? (d.profiles[0] as { full_name: string | null } | null) ?? null
      : (d.profiles as unknown as { full_name: string | null } | null),
  }))

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--md-bg)' }}>
        <Navbar />
        <BrowseClient doctors={safeDocts} />
      </div>
    </PageTransition>
  )
}
