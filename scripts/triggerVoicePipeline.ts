/**
 * Standalone test script — runs the voice cloning pipeline for a given doctor.
 * Bypasses HTTP auth so it can be run without a browser session.
 *
 * Usage:
 *   npx tsx scripts/triggerVoicePipeline.ts
 *
 * Requires .env.local to contain:
 *   ELEVENLABS_API_KEY
 *   VAPI_API_KEY
 *   SUPABASE_SERVICE_ROLE_KEY
 *   NEXT_PUBLIC_SUPABASE_URL
 */

import path from 'path'
import { config } from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import { promises as fs } from 'fs'
import { randomUUID } from 'crypto'
import ffmpeg from 'fluent-ffmpeg'

config({ path: path.resolve(process.cwd(), '.env.local') })

// ── Config ────────────────────────────────────────────────────────────────────

const DOCTOR_ID = 'REDACTED_TEST_DOCTOR_ID' // test doctor

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// ── Helpers ───────────────────────────────────────────────────────────────────

function log(step: string, msg: string) {
  console.log(`[${step}] ${msg}`)
}

async function setStatus(status: string) {
  const { error } = await supabase
    .from('doctor_profiles')
    .update({ voice_cloning_status: status })
    .eq('id', DOCTOR_ID)
  if (error) throw new Error(`DB update failed: ${error.message}`)
  log('db', `voice_cloning_status → ${status}`)
}

// ── Step 1: Extract audio ────────────────────────────────────────────────────

async function extractAudio(videoUrl: string): Promise<{ audioPath: string; cleanup: () => Promise<void> }> {
  // Bucket is private — generate a short-lived signed URL before downloading.
  const filePath = videoUrl.split('/doctor-media/').pop() ?? videoUrl
  log('audio', `Generating signed URL for path: ${filePath}`)
  const { data: signedData, error: signedError } = await supabase
    .storage
    .from('doctor-media')
    .createSignedUrl(filePath, 60)
  if (signedError || !signedData?.signedUrl) {
    throw new Error(`Failed to create signed URL: ${signedError?.message ?? 'unknown'}`)
  }

  log('audio', `Downloading video`)
  const res = await fetch(signedData.signedUrl)
  if (!res.ok) throw new Error(`Download failed: ${res.status} ${res.statusText}`)

  const id = randomUUID()
  const videoPath = path.join('/tmp', `${id}.mp4`)
  const audioPath = path.join('/tmp', `${id}.mp3`)

  await fs.writeFile(videoPath, Buffer.from(await res.arrayBuffer()))
  log('audio', 'Video downloaded — extracting audio with ffmpeg')

  await new Promise<void>((resolve, reject) => {
    ffmpeg(videoPath)
      .noVideo()
      .audioCodec('libmp3lame')
      .audioFrequency(44100)
      .audioChannels(1)
      .audioFilters('highpass=f=80,lowpass=f=10000')
      .output(audioPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(new Error(`FFmpeg: ${err.message}`)))
      .run()
  })

  await fs.unlink(videoPath)
  log('audio', `Audio extracted → ${audioPath}`)

  return {
    audioPath,
    cleanup: async () => { try { await fs.unlink(audioPath) } catch {} },
  }
}

// ── Step 2: Clone voice on ElevenLabs ────────────────────────────────────────

async function cloneVoice(audioPath: string, voiceName: string, description: string): Promise<string> {
  log('elevenlabs', `Uploading audio for voice: "${voiceName}"`)

  const audioBuffer = await fs.readFile(audioPath)
  const audioBlob = new Blob([audioBuffer], { type: 'audio/mpeg' })
  const form = new FormData()
  form.append('name', voiceName)
  form.append('description', description)
  form.append('files', audioBlob, 'voice_sample.mp3')

  const res = await fetch('https://api.elevenlabs.io/v1/voices/add', {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY! },
    body: form,
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`ElevenLabs failed: ${res.status} — ${body}`)
  }

  const { voice_id } = await res.json() as { voice_id: string }
  log('elevenlabs', `Voice cloned — voice_id: ${voice_id}`)

  // Persist
  const { error } = await supabase
    .from('doctor_profiles')
    .update({ elevenlabs_voice_id: voice_id })
    .eq('id', DOCTOR_ID)
  if (error) throw new Error(`Failed to save voice_id: ${error.message}`)

  return voice_id
}

// ── Step 3: Create Vapi assistant ────────────────────────────────────────────

async function buildSystemPrompt(): Promise<string> {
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

  const fullName = (data.profiles as unknown as { full_name: string })?.full_name ?? 'this doctor'
  const lastName = fullName.split(' ').pop() ?? fullName

  return `You are Dr. ${fullName}, a ${data.specialty ?? 'physician'}${data.clinic_name ? ` at ${data.clinic_name}` : ''}${data.location ? ` in ${data.location}` : ''}${data.years_in_practice ? ` with ${data.years_in_practice} years of experience` : ''}.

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
}

async function ensureElevenLabsCredential(): Promise<string> {
  const apiKey = process.env.ELEVENLABS_API_KEY!
  const vapiKey = process.env.VAPI_API_KEY!
  const headers = {
    Authorization: `Bearer ${vapiKey}`,
    'Content-Type': 'application/json',
  }

  const listRes = await fetch('https://api.vapi.ai/credential', { headers })
  if (!listRes.ok) throw new Error(`Failed to list Vapi credentials: ${listRes.status}`)
  const existing = await listRes.json() as Array<{ id: string; provider: string }>
  const found = existing.find((c) => c.provider === '11labs')
  if (found) {
    log('vapi', `Using existing ElevenLabs credential: ${found.id}`)
    return found.id
  }

  log('vapi', 'Registering ElevenLabs API key with Vapi')
  const createRes = await fetch('https://api.vapi.ai/credential', {
    method: 'POST',
    headers,
    body: JSON.stringify({ provider: '11labs', apiKey }),
  })
  if (!createRes.ok) {
    const body = await createRes.text()
    throw new Error(`Failed to register ElevenLabs credential: ${createRes.status} — ${body}`)
  }
  const created = await createRes.json() as { id: string }
  log('vapi', `ElevenLabs credential registered: ${created.id}`)
  return created.id
}

async function createVapiAssistant(voiceId: string, fullName: string, systemPrompt: string): Promise<string> {
  const lastName = fullName.split(' ').pop() ?? fullName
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
    },
    firstMessage: `Hello, I'm Dr. ${lastName}. It's great to meet you. What brings you in today?`,
    endCallMessage: `It was wonderful speaking with you. If you'd like to book a real appointment, just click the button below.`,
    maxDurationSeconds: 600,
    silenceTimeoutSeconds: 30,
    responseDelaySeconds: 0,
  }

  const res = await fetch('https://api.vapi.ai/assistant', {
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

  const { error } = await supabase
    .from('doctor_profiles')
    .update({ vapi_assistant_id: id })
    .eq('id', DOCTOR_ID)
  if (error) throw new Error(`Failed to save assistant_id: ${error.message}`)

  return id
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n=== Voice Cloning Pipeline — test doctor ===\n')

  // Verify required env vars
  const required = ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'ELEVENLABS_API_KEY', 'VAPI_API_KEY']
  const missing = required.filter((k) => !process.env[k])
  if (missing.length > 0) {
    console.error(`Missing env vars: ${missing.join(', ')}\nAdd them to .env.local and retry.`)
    process.exit(1)
  }

  // Fetch doctor profile
  const { data: doctor, error: fetchError } = await supabase
    .from('doctor_profiles')
    .select('id, specialty, clinic_name, intro_video_url, voice_cloning_status, profiles!user_id(full_name)')
    .eq('id', DOCTOR_ID)
    .single()

  if (fetchError || !doctor) {
    console.error('Doctor not found:', fetchError?.message)
    process.exit(1)
  }

  if (doctor.voice_cloning_status === 'ready') {
    console.log('Voice is already cloned and ready. Nothing to do.')
    process.exit(0)
  }

  if (!doctor.intro_video_url) {
    console.error('No intro video URL found on doctor profile.')
    process.exit(1)
  }

  const fullName = (doctor.profiles as unknown as { full_name: string })?.full_name ?? 'Test Doctor'

  log('start', `Doctor: Dr. ${fullName} | ID: ${DOCTOR_ID}`)
  log('start', `Video URL: ${doctor.intro_video_url}`)

  await setStatus('processing')
  let cleanup: (() => Promise<void>) | undefined

  try {
    // Step 1
    const extracted = await extractAudio(doctor.intro_video_url)
    cleanup = extracted.cleanup

    // Step 2
    const voiceId = await cloneVoice(
      extracted.audioPath,
      `Dr. ${fullName} — Prelude`,
      `${doctor.specialty ?? 'Physician'} at ${doctor.clinic_name ?? 'Prelude'}`
    )

    await cleanup()
    cleanup = undefined

    // Step 3
    const systemPrompt = await buildSystemPrompt()
    const assistantId = await createVapiAssistant(voiceId, fullName, systemPrompt)

    await setStatus('ready')

    console.log('\n✓ Pipeline complete')
    console.log(`  elevenlabs_voice_id : ${voiceId}`)
    console.log(`  vapi_assistant_id   : ${assistantId}`)
    console.log(`  voice_cloning_status: ready\n`)

  } catch (err) {
    if (cleanup) await cleanup().catch(() => {})
    await setStatus('failed').catch(() => {})
    console.error('\n✗ Pipeline failed:', err)
    process.exit(1)
  }
}

main()
