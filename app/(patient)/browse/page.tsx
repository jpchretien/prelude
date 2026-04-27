import { createServiceRoleClient, signStorageUrl } from '@/lib/supabase/server'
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
  photoSignedUrl: string | null
  verification_status: string | null
  profiles: { full_name: string | null } | null
}

export default async function BrowsePage() {
  const supabase = createServiceRoleClient()

  const { data: doctors } = await supabase
    .from('doctor_profiles')
    .select(`
      id,
      specialty,
      clinic_name,
      location,
      bedside_manner,
      intro_video_url,
      photo_url,
      verification_status,
      profiles!user_id(full_name)
    `)
    .eq('is_published', true)
    .eq('onboarding_completed', true)
    .eq('verification_status', 'verified')

  const rawDocs = doctors ?? []

  const photoSignedUrls = await Promise.all(
    rawDocs.map((d) =>
      signStorageUrl((d as { photo_url?: string | null }).photo_url ?? null, 60)
    )
  )

  const safeDocts: DoctorRow[] = rawDocs.map((d, i) => ({
    id: d.id,
    specialty: d.specialty,
    clinic_name: d.clinic_name,
    location: d.location,
    bedside_manner: d.bedside_manner,
    intro_video_url: d.intro_video_url,
    photoSignedUrl: photoSignedUrls[i],
    verification_status: (d as { verification_status?: string | null }).verification_status ?? null,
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
