import { createReadStream } from 'fs'
import { promises as fs } from 'fs'
import { createServiceRoleClient } from '@/lib/supabase/server'

const ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1'

export async function cloneVoice(params: {
  audioPath: string
  doctorId: string
  voiceName: string
  description: string
}): Promise<string> {
  const { audioPath, doctorId, voiceName, description } = params
  const supabase = createServiceRoleClient()

  // Read audio file as buffer for multipart upload
  const audioBuffer = await fs.readFile(audioPath)
  const audioBlob = new Blob([audioBuffer], { type: 'audio/mpeg' })

  const form = new FormData()
  form.append('name', voiceName)
  form.append('description', description)
  form.append('files', audioBlob, 'voice_sample.mp3')

  const response = await fetch(`${ELEVENLABS_API_URL}/voices/add`, {
    method: 'POST',
    headers: {
      'xi-api-key': process.env.ELEVENLABS_API_KEY!,
    },
    body: form,
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`ElevenLabs voice cloning failed: ${response.status} — ${body}`)
  }

  const data = await response.json() as { voice_id: string }
  const voiceId = data.voice_id

  // Persist voice_id and mark ready
  const { error } = await supabase
    .from('doctor_profiles')
    .update({
      elevenlabs_voice_id: voiceId,
      voice_cloning_status: 'processing', // still need to create Vapi assistant
    })
    .eq('id', doctorId)

  if (error) {
    throw new Error(`Failed to save voice_id to DB: ${error.message}`)
  }

  return voiceId
}
