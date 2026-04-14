import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase/server'
import { buildDoctorSystemPrompt } from '@/lib/ai/buildDoctorSystemPrompt'
import { extractAudio } from '@/lib/voice/extractAudio'
import { cloneVoice } from '@/lib/voice/cloneVoice'
import { createVapiAssistant } from '@/lib/voice/createVapiAssistant'

export async function POST(req: NextRequest) {
  // Auth: only the doctor who owns the profile may trigger this
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json() as { doctorId?: string }
  const { doctorId } = body
  if (!doctorId) {
    return NextResponse.json({ error: 'doctorId is required' }, { status: 400 })
  }

  const serviceClient = createServiceRoleClient()

  // Verify the requesting user owns this doctor profile
  const { data: profile, error: profileError } = await serviceClient
    .from('doctor_profiles')
    .select('id, user_id, intro_video_url, voice_cloning_status, specialty, clinic_name')
    .eq('id', doctorId)
    .single()

  if (profileError || !profile) {
    return NextResponse.json({ error: 'Doctor profile not found' }, { status: 404 })
  }

  if (profile.user_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (!profile.intro_video_url) {
    return NextResponse.json({ error: 'No intro video uploaded' }, { status: 400 })
  }

  // Already succeeded — don't re-run
  if (profile.voice_cloning_status === 'ready') {
    return NextResponse.json({ status: 'ready' })
  }

  // Get the doctor's full name for the voice and assistant
  const { data: profileName } = await serviceClient
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single()

  const fullName = profileName?.full_name ?? 'Unknown Doctor'
  const lastName = fullName.split(' ').pop() ?? fullName

  // Mark as processing immediately so the dashboard can show progress
  await serviceClient
    .from('doctor_profiles')
    .update({ voice_cloning_status: 'processing' })
    .eq('id', doctorId)

  // Run the pipeline in the background — respond 202 immediately so the
  // client doesn't hang waiting for ffmpeg + ElevenLabs + Vapi to finish.
  runPipeline({
    doctorId,
    videoUrl: profile.intro_video_url,
    fullName,
    lastName,
    specialty: profile.specialty ?? 'physician',
    clinicName: profile.clinic_name ?? '',
  }).catch((err) => {
    console.error('[voice/clone] Pipeline failed for doctor', doctorId, err)
  })

  return NextResponse.json({ status: 'processing' }, { status: 202 })
}

async function runPipeline(params: {
  doctorId: string
  videoUrl: string
  fullName: string
  lastName: string
  specialty: string
  clinicName: string
}) {
  const { doctorId, videoUrl, fullName, lastName, specialty, clinicName } = params
  const serviceClient = createServiceRoleClient()

  let cleanup: (() => Promise<void>) | undefined

  try {
    // Step 1 — Extract audio from intro video
    // The bucket is private so we need a signed URL rather than the stored public URL.
    const filePath = videoUrl.split('/doctor-media/').pop() ?? videoUrl
    const { data: signedData, error: signedError } = await serviceClient
      .storage
      .from('doctor-media')
      .createSignedUrl(filePath, 60)
    if (signedError || !signedData?.signedUrl) {
      throw new Error(`Failed to create signed URL for video: ${signedError?.message ?? 'unknown'}`)
    }
    const extracted = await extractAudio(signedData.signedUrl)
    cleanup = extracted.cleanup

    // Step 2 — Clone voice on ElevenLabs
    const voiceId = await cloneVoice({
      audioPath: extracted.audioPath,
      doctorId,
      voiceName: `Dr. ${fullName} — Prelude`,
      description: `${specialty} at ${clinicName}`,
    })

    // Cleanup temp audio now that ElevenLabs has it
    await cleanup()
    cleanup = undefined

    // Step 3 — Build system prompt and create Vapi assistant
    const systemPrompt = await buildDoctorSystemPrompt(doctorId)

    await createVapiAssistant({
      doctorId,
      voiceId,
      systemPrompt,
      fullName,
      lastName,
    })

  } catch (err) {
    // Attempt cleanup of any temp files
    if (cleanup) {
      await cleanup().catch(() => {})
    }

    // Mark as failed so the dashboard can surface it
    try {
      await serviceClient
        .from('doctor_profiles')
        .update({ voice_cloning_status: 'failed' })
        .eq('id', doctorId)
    } catch {
      // Best-effort — don't mask the original error
    }

    throw err
  }
}
