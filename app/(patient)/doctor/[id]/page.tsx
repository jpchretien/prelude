import { createServiceRoleClient, signStorageUrl } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Navbar from '@/components/prelude/Navbar'
import PageTransition from '@/components/prelude/PageTransition'
import DoctorProfileClient from './DoctorProfileClient'

interface Props {
  params: Promise<{ id: string }>
}

export default async function DoctorProfilePage({ params }: Props) {
  const { id } = await params
  const supabase = createServiceRoleClient()

  const { data, error } = await supabase
    .from('doctor_profiles')
    .select(`
      id,
      specialty,
      clinic_name,
      location,
      years_in_practice,
      bedside_manner,
      explains_complex_concepts,
      handles_patient_anxiety,
      patient_involvement_philosophy,
      typical_first_appointment,
      hesitant_patient_example,
      patient_departure_feeling,
      intro_video_url,
      photo_url,
      is_published,
      verification_status,
      profiles!user_id(full_name)
    `)
    .eq('id', id)
    .single()

  if (error || !data || !data.is_published) {
    notFound()
  }

  const profilesRaw = data.profiles as unknown
  const profileObj = Array.isArray(profilesRaw) ? profilesRaw[0] : profilesRaw
  const name = (profileObj as { full_name: string | null } | null)?.full_name ?? 'Doctor'

  const [videoSignedUrl, photoSignedUrl] = await Promise.all([
    signStorageUrl((data as { intro_video_url?: string | null }).intro_video_url ?? null, 60),
    signStorageUrl((data as { photo_url?: string | null }).photo_url ?? null, 60),
  ])

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--md-bg)' }}>
        <Navbar />
        <DoctorProfileClient
          doctor={{
            id: data.id,
            specialty: data.specialty ?? null,
            clinic_name: data.clinic_name ?? null,
            location: data.location ?? null,
            years_in_practice: data.years_in_practice ?? null,
            bedside_manner: data.bedside_manner ?? null,
            explains_complex_concepts: data.explains_complex_concepts ?? null,
            handles_patient_anxiety: data.handles_patient_anxiety ?? null,
            patient_involvement_philosophy: data.patient_involvement_philosophy ?? null,
            typical_first_appointment: data.typical_first_appointment ?? null,
            hesitant_patient_example: data.hesitant_patient_example ?? null,
            patient_departure_feeling: data.patient_departure_feeling ?? null,
            videoSignedUrl,
            photoSignedUrl,
            name,
            verification_status: (data as { verification_status?: string | null }).verification_status ?? null,
          }}
        />
      </div>
    </PageTransition>
  )
}
