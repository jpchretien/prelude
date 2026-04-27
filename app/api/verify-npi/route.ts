import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'

// Maps our specialty labels to NPI taxonomy classification keywords
const SPECIALTY_TAXONOMY_MAP: Record<string, string[]> = {
  'Cardiology': ['cardiology', 'cardiovascular'],
  'Dermatology': ['dermatology'],
  'Family Medicine': ['family medicine', 'family practice'],
  'Internal Medicine': ['internal medicine'],
  'Neurology': ['neurology'],
  'Oncology': ['oncology', 'hematology'],
  'Orthopedics': ['orthopedic'],
  'Pediatrics': ['pediatric'],
  'Psychiatry': ['psychiatry', 'psychiatric'],
  'Other': [],
}

function normalizeName(s: string) {
  return s.toLowerCase().replace(/[^a-z\s]/g, '').trim()
}

function namesMatch(npiFirst: string, npiLast: string, fullName: string): boolean {
  const full = normalizeName(fullName)
  const first = normalizeName(npiFirst)
  const last = normalizeName(npiLast)
  return full.includes(first) && full.includes(last)
}

function specialtyMatches(taxonomies: { desc: string }[], specialty: string): boolean {
  const keywords = SPECIALTY_TAXONOMY_MAP[specialty] ?? []
  if (keywords.length === 0) return true // "Other" — skip specialty check
  return taxonomies.some((t) =>
    keywords.some((kw) => t.desc.toLowerCase().includes(kw))
  )
}

export async function POST(req: NextRequest) {
  const { doctorId } = await req.json()
  if (!doctorId) return NextResponse.json({ error: 'Missing doctorId' }, { status: 400 })

  const supabase = createServiceRoleClient()

  const { data: doctor, error: fetchErr } = await supabase
    .from('doctor_profiles')
    .select('npi_number, specialty, profiles!user_id(full_name)')
    .eq('id', doctorId)
    .single()

  if (fetchErr || !doctor) {
    return NextResponse.json({ error: 'Doctor not found' }, { status: 404 })
  }

  const fullName = Array.isArray(doctor.profiles)
    ? (doctor.profiles[0] as { full_name: string | null } | null)?.full_name ?? ''
    : (doctor.profiles as { full_name: string | null } | null)?.full_name ?? ''

  const npiNumber = doctor.npi_number?.trim()

  // No NPI supplied — flag for manual review
  if (!npiNumber) {
    await supabase
      .from('doctor_profiles')
      .update({ verification_status: 'in_review' })
      .eq('id', doctorId)
    return NextResponse.json({ status: 'in_review', reason: 'no_npi' })
  }

  // Call the public NPI Registry API
  let npiData: { results?: { basic?: { first_name?: string; last_name?: string }; taxonomies?: { desc: string; primary: boolean }[] }[] }
  try {
    const res = await fetch(
      `https://npiregistry.cms.hhs.gov/api/?number=${encodeURIComponent(npiNumber)}&version=2.1`,
      { headers: { Accept: 'application/json' } }
    )
    npiData = await res.json()
  } catch {
    // Network failure — fall back to manual review
    await supabase
      .from('doctor_profiles')
      .update({ verification_status: 'in_review' })
      .eq('id', doctorId)
    return NextResponse.json({ status: 'in_review', reason: 'api_error' })
  }

  const result = npiData.results?.[0]
  if (!result?.basic) {
    // NPI not found in registry
    await supabase
      .from('doctor_profiles')
      .update({ verification_status: 'in_review' })
      .eq('id', doctorId)
    return NextResponse.json({ status: 'in_review', reason: 'npi_not_found' })
  }

  const { first_name = '', last_name = '' } = result.basic
  const taxonomies = result.taxonomies ?? []

  const nameOk = namesMatch(first_name, last_name, fullName)
  const specialtyOk = specialtyMatches(taxonomies, doctor.specialty ?? '')

  if (nameOk && specialtyOk) {
    await supabase
      .from('doctor_profiles')
      .update({ verification_status: 'verified', is_published: true })
      .eq('id', doctorId)
    return NextResponse.json({ status: 'verified' })
  }

  // Name or specialty mismatch — flag for manual review
  await supabase
    .from('doctor_profiles')
    .update({ verification_status: 'in_review' })
    .eq('id', doctorId)
  return NextResponse.json({
    status: 'in_review',
    reason: 'mismatch',
    nameOk,
    specialtyOk,
  })
}
