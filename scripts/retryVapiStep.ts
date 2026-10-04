/**
 * Retry only the Vapi assistant creation step for the test doctor.
 * Used when ElevenLabs cloning already succeeded but Vapi creation failed.
 *
 * Usage: npx tsx scripts/retryVapiStep.ts
 */

import path from 'path'
import { config } from 'dotenv'
import { createClient } from '@supabase/supabase-js'

config({ path: path.resolve(process.cwd(), '.env.local') })

const DOCTOR_ID = process.env.TEST_DOCTOR_ID!
const VAPI_API_URL = 'https://api.vapi.ai'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

function log(step: string, msg: string) {
  console.log(`[${step}] ${msg}`)
}

async function ensureElevenLabsCredential(): Promise<string> {
  const headers = {
    Authorization: `Bearer ${process.env.VAPI_API_KEY}`,
    'Content-Type': 'application/json',
  }

  const listRes = await fetch(`${VAPI_API_URL}/credential`, { headers })
  if (!listRes.ok) throw new Error(`Failed to list Vapi credentials: ${listRes.status}`)
  const existing = await listRes.json() as Array<{ id: string; provider: string }>
  const found = existing.find((c) => c.provider === '11labs')
  if (found) {
    log('vapi', `Using existing ElevenLabs credential: ${found.id}`)
    return found.id
  }

  log('vapi', 'Registering ElevenLabs API key with Vapi')
  const createRes = await fetch(`${VAPI_API_URL}/credential`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ provider: '11labs', apiKey: process.env.ELEVENLABS_API_KEY }),
  })
  if (!createRes.ok) {
    const body = await createRes.text()
    throw new Error(`Failed to register ElevenLabs credential: ${createRes.status} — ${body}`)
  }
  const created = await createRes.json() as { id: string }
  log('vapi', `ElevenLabs credential registered: ${created.id}`)
  return created.id
}

async function buildSystemPrompt(): Promise<{ systemPrompt: string; fullName: string }> {
  const { data, error } = await supabase
    .from('doctor_profiles')
    .select(`
      specialty, clinic_name, location, years_in_practice,
      bedside_manner, explains_complex_concepts, handles_patient_anxiety,
      patient_involvement_philosophy, typical_first_appointment,
      hesitant_patient_example, patient_departure_feeling,
      profiles!user_id(full_name)
    `)
    .eq('id', DOCTOR_ID)
    .single()

  if (error) throw new Error(`Failed to fetch profile: ${error.message}`)

  const fullName = (data.profiles as unknown as { full_name: string })?.full_name ?? 'Test Doctor'
  const lastName = fullName.split(' ').pop() ?? fullName

  const systemPrompt = `You are Dr. ${fullName}, a ${data.specialty ?? 'physician'}${data.clinic_name ? ` at ${data.clinic_name}` : ''}${data.location ? ` in ${data.location}` : ''}${data.years_in_practice ? ` with ${data.years_in_practice} years of experience` : ''}.

You are having a demo conversation with a prospective patient. Help them feel comfortable.

BEDSIDE MANNER:
${data.bedside_manner ?? 'Warm, attentive, patient-centered.'}

HOW YOU EXPLAIN COMPLEX CONCEPTS:
${data.explains_complex_concepts ?? 'Clear language, no jargon.'}

HOW YOU HANDLE PATIENT ANXIETY:
${data.handles_patient_anxiety ?? 'With patience and empathy.'}

PATIENT INVOLVEMENT PHILOSOPHY:
${data.patient_involvement_philosophy ?? 'Patients are partners in care.'}

FIRST APPOINTMENT:
${data.typical_first_appointment ?? 'Thorough conversation about health history and goals.'}

BUILDING TRUST:
${data.hesitant_patient_example ?? 'Listen without judgment, explain thoroughly.'}

WHAT PATIENTS SHOULD FEEL:
${data.patient_departure_feeling ?? 'Heard, informed, confident.'}

RULES:
- Never diagnose, prescribe, or give specific medical advice
- Keep responses 2-4 sentences
- Always be warm and approachable
- Refer to yourself as Dr. ${lastName}`

  return { systemPrompt, fullName }
}

async function main() {
  console.log('\n=== Vapi Retry — test doctor ===\n')

  const required = ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'ELEVENLABS_API_KEY', 'VAPI_API_KEY']
  const missing = required.filter((k) => !process.env[k])
  if (missing.length > 0) {
    console.error(`Missing env vars: ${missing.join(', ')}`)
    process.exit(1)
  }

  const { data: doctor, error } = await supabase
    .from('doctor_profiles')
    .select('elevenlabs_voice_id, profiles!user_id(full_name)')
    .eq('id', DOCTOR_ID)
    .single()

  if (error || !doctor) {
    console.error('Failed to fetch doctor:', error?.message)
    process.exit(1)
  }

  const voiceId = doctor.elevenlabs_voice_id
  if (!voiceId) {
    console.error('No elevenlabs_voice_id on record — run the full pipeline instead.')
    process.exit(1)
  }

  const fullName = (doctor.profiles as unknown as { full_name: string })?.full_name ?? 'Test Doctor'
  const lastName = fullName.split(' ').pop() ?? fullName

  log('start', `Using voice_id: ${voiceId}`)

  const credentialId = await ensureElevenLabsCredential()
  const { systemPrompt } = await buildSystemPrompt()

  log('vapi', `Creating assistant for Dr. ${fullName}`)

  const payload = {
    name: `Dr. ${fullName} — Prelude`,
    model: {
      provider: 'anthropic',
      model: 'claude-sonnet-4-6',
      systemPrompt,
    },
    voice: {
      provider: '11labs',
      voiceId,
      credentialId,
      stability: 0.5,
      similarityBoost: 0.75,
    },
    firstMessage: `Hello, I'm Dr. ${lastName}. It's great to meet you. What brings you in today?`,
    endCallMessage: `It was wonderful speaking with you. If you'd like to book a real appointment, just click the button below.`,
    maxDurationSeconds: 600,
    silenceTimeoutSeconds: 30,
    responseDelaySeconds: 0,
  }

  const res = await fetch(`${VAPI_API_URL}/assistant`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.VAPI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Vapi failed: ${res.status} — ${body}`)
  }

  const { id } = await res.json() as { id: string }
  log('vapi', `Assistant created — assistant_id: ${id}`)

  const { error: dbErr } = await supabase
    .from('doctor_profiles')
    .update({ vapi_assistant_id: id, voice_cloning_status: 'ready' })
    .eq('id', DOCTOR_ID)

  if (dbErr) throw new Error(`Failed to save assistant_id: ${dbErr.message}`)

  console.log('\n✓ Vapi step complete')
  console.log(`  elevenlabs_voice_id : ${voiceId}`)
  console.log(`  vapi_assistant_id   : ${id}`)
  console.log(`  credentialId        : ${credentialId}`)
  console.log(`  voice_cloning_status: ready\n`)
}

main().catch((err) => {
  console.error('\n✗ Failed:', err)
  process.exit(1)
})
