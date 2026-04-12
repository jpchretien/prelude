import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/medemo/Navbar'
import DoctorAvatar from '@/components/medemo/DoctorAvatar'
import { getSpecialtyColor } from '@/lib/specialty'
import PageTransition from '@/components/medemo/PageTransition'

interface Props {
  params: Promise<{ id: string }>
}

function Section({ title, body }: { title: string; body: string | null }) {
  if (!body) return null
  return (
    <div>
      <h3
        className="mb-2 text-xs font-semibold uppercase tracking-widest"
        style={{ color: 'var(--md-teal)', fontFamily: 'var(--font-plus-jakarta)' }}
      >
        {title}
      </h3>
      <p
        className="leading-relaxed"
        style={{
          color: 'var(--md-text)',
          fontSize: '15px',
          fontFamily: 'var(--font-plus-jakarta)',
          lineHeight: '1.7',
        }}
      >
        {body}
      </p>
    </div>
  )
}

export default async function DoctorProfilePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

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
      is_published,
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
  const color = getSpecialtyColor(data.specialty)

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--md-bg)' }}>
      <Navbar />

      <main className="flex-1 px-6 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Back link */}
          <Link
            href="/browse"
            className="inline-flex items-center gap-2 mb-8 text-sm transition-opacity hover:opacity-70"
            style={{
              color: 'var(--md-text-secondary)',
              fontFamily: 'var(--font-plus-jakarta)',
              textDecoration: 'none',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to browse
          </Link>

          {/* Profile header */}
          <div
            className="flex flex-col md:flex-row items-center md:items-start gap-8 p-8 mb-8"
            style={{
              backgroundColor: 'var(--md-surface)',
              borderRadius: '20px',
              boxShadow: '0 8px 32px rgba(244,115,106,0.10)',
            }}
          >
            <DoctorAvatar specialty={data.specialty} size={120} />

            <div className="flex-1 text-center md:text-left">
              <h1
                className="mb-2"
                style={{
                  fontFamily: 'var(--font-lora)',
                  fontSize: '32px',
                  fontWeight: 600,
                  color: 'var(--md-text)',
                }}
              >
                Dr. {name}
              </h1>

              {/* Specialty badge */}
              <span
                className="inline-block text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
                style={{
                  backgroundColor: `${color}18`,
                  color: color,
                  fontFamily: 'var(--font-plus-jakarta)',
                }}
              >
                {data.specialty ?? 'General Practice'}
              </span>

              <div className="flex flex-col gap-2">
                {data.clinic_name && (
                  <div
                    className="flex items-center justify-center md:justify-start gap-2 text-sm"
                    style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color }}>
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                    {data.clinic_name}
                  </div>
                )}
                {data.location && (
                  <div
                    className="flex items-center justify-center md:justify-start gap-2 text-sm"
                    style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color }}>
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {data.location}
                  </div>
                )}
                {data.years_in_practice && (
                  <div
                    className="flex items-center justify-center md:justify-start gap-2 text-sm"
                    style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color }}>
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {data.years_in_practice} years in practice
                  </div>
                )}
              </div>

              {/* CTA */}
              <div className="mt-6">
                <Link
                  href={`/demo/${data.id}`}
                  className="inline-flex items-center justify-center transition-all hover:-translate-y-0.5 font-semibold"
                  style={{
                    background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                    color: '#fff',
                    borderRadius: '24px',
                    padding: '12px 28px',
                    fontSize: '15px',
                    fontFamily: 'var(--font-plus-jakarta)',
                    textDecoration: 'none',
                    boxShadow: '0 4px 16px rgba(244,115,106,0.25)',
                  }}
                >
                  Start Demo
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* About sections */}
            <div
              className="md:col-span-2 flex flex-col gap-8 p-8"
              style={{
                backgroundColor: 'var(--md-surface)',
                borderRadius: '20px',
                boxShadow: '0 8px 32px rgba(244,115,106,0.08)',
              }}
            >
              <h2
                className="text-xl font-semibold"
                style={{ color: 'var(--md-text)', fontFamily: 'var(--font-plus-jakarta)' }}
              >
                About Dr. {name.split(' ')[0]}
              </h2>
              <Section title="Bedside manner" body={data.bedside_manner} />
              <Section title="Patient involvement philosophy" body={data.patient_involvement_philosophy} />
              <Section title="What to expect in a first appointment" body={data.typical_first_appointment} />
              <Section title="What patients feel when they leave" body={data.patient_departure_feeling} />
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-6">
              {/* Video card */}
              {data.intro_video_url ? (
                <div
                  className="p-6"
                  style={{
                    backgroundColor: 'var(--md-surface)',
                    borderRadius: '20px',
                    boxShadow: '0 8px 32px rgba(244,115,106,0.08)',
                  }}
                >
                  <h3
                    className="text-sm font-semibold mb-4"
                    style={{ color: 'var(--md-text)', fontFamily: 'var(--font-plus-jakarta)' }}
                  >
                    Introduction video
                  </h3>
                  <video
                    src={data.intro_video_url}
                    controls
                    className="w-full"
                    style={{ borderRadius: '12px' }}
                  />
                </div>
              ) : null}

              {/* Quick CTA card */}
              <div
                className="p-6 text-center"
                style={{
                  background: `linear-gradient(135deg, ${color}15, rgba(61,189,181,0.10))`,
                  borderRadius: '20px',
                  border: `1.5px solid ${color}25`,
                }}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{
                    background: `linear-gradient(135deg, ${color}, ${color}99)`,
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <p
                  className="text-sm mb-4 leading-relaxed"
                  style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
                >
                  Have a conversation with Dr. {name.split(' ')[0]}&apos;s AI before you commit to an appointment.
                </p>
                <Link
                  href={`/demo/${data.id}`}
                  className="inline-flex items-center justify-center w-full transition-all hover:-translate-y-0.5 text-sm font-semibold"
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
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
    </PageTransition>
  )
}
