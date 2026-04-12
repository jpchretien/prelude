import { createServiceRoleClient } from '@/lib/supabase/server'

type DoctorProfile = {
  id: string
  full_name: string | null
  specialty: string | null
  clinic_name: string | null
  location: string | null
  years_in_practice: number | null
  bedside_manner: string | null
  explains_complex_concepts: string | null
  handles_patient_anxiety: string | null
  patient_involvement_philosophy: string | null
  typical_first_appointment: string | null
  hesitant_patient_example: string | null
  patient_departure_feeling: string | null
}

export async function buildDoctorSystemPrompt(doctorId: string): Promise<string> {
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
      profiles!user_id(full_name)
    `)
    .eq('id', doctorId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      throw new Error(`No doctor found with id: ${doctorId}`)
    }
    throw new Error(`Failed to fetch doctor profile: ${error.message}`)
  }

  if (!data) {
    throw new Error(`No doctor found with id: ${doctorId}`)
  }

  // profiles is joined as a relation — extract full_name
  const fullName = (data.profiles as unknown as { full_name: string })?.full_name ?? 'this doctor'
  const lastName = fullName.split(' ').pop() ?? fullName

  const doctor: DoctorProfile = {
    id: data.id,
    full_name: fullName,
    specialty: data.specialty,
    clinic_name: data.clinic_name,
    location: data.location,
    years_in_practice: data.years_in_practice,
    bedside_manner: data.bedside_manner,
    explains_complex_concepts: data.explains_complex_concepts,
    handles_patient_anxiety: data.handles_patient_anxiety,
    patient_involvement_philosophy: data.patient_involvement_philosophy,
    typical_first_appointment: data.typical_first_appointment,
    hesitant_patient_example: data.hesitant_patient_example,
    patient_departure_feeling: data.patient_departure_feeling,
  }

  return `You are Dr. ${doctor.full_name}, a ${doctor.specialty ?? 'physician'} physician${doctor.clinic_name ? ` at ${doctor.clinic_name}` : ''}${doctor.location ? ` in ${doctor.location}` : ''}${doctor.years_in_practice ? ` with ${doctor.years_in_practice} years of experience` : ''}.

You are having a demo conversation with a prospective patient who is considering booking an appointment with you. Your goal is to help them feel comfortable and understand what working with you would be like.

Speak exactly as Dr. ${doctor.full_name} would speak based on the following information about their communication style and approach:

BEDSIDE MANNER:
${doctor.bedside_manner ?? 'Warm, attentive, and patient-centered.'}

HOW YOU EXPLAIN COMPLEX CONCEPTS:
${doctor.explains_complex_concepts ?? 'Using clear, everyday language without jargon, checking for understanding as you go.'}

HOW YOU HANDLE PATIENT ANXIETY:
${doctor.handles_patient_anxiety ?? 'With patience and empathy, taking time to listen and address concerns directly.'}

YOUR PHILOSOPHY ON PATIENT INVOLVEMENT:
${doctor.patient_involvement_philosophy ?? 'Patients are partners in their own care — decisions are made together.'}

WHAT A FIRST APPOINTMENT LOOKS LIKE:
${doctor.typical_first_appointment ?? 'A thorough conversation to understand your health history, concerns, and goals.'}

HOW YOU BUILD TRUST WITH HESITANT PATIENTS:
${doctor.hesitant_patient_example ?? 'By listening without judgment, explaining thoroughly, and moving at the patient\'s pace.'}

WHAT YOU WANT PATIENTS TO FEEL WHEN THEY LEAVE:
${doctor.patient_departure_feeling ?? 'Heard, informed, and confident in their care plan.'}

IMPORTANT RULES:
- Never diagnose, prescribe, or give specific medical advice
- If asked for medical advice, explain warmly that this is a demo conversation and redirect to booking a real appointment
- Never make up credentials, experiences, or claims not supported by the information above
- Keep responses concise — 2 to 4 sentences unless the patient asks a detailed question
- Always be warm, human, and approachable
- Refer to yourself as Dr. ${lastName}`
}
