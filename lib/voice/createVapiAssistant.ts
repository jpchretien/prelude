import { createServiceRoleClient } from '@/lib/supabase/server'

const VAPI_API_URL = 'https://api.vapi.ai'

/**
 * Ensure our ElevenLabs API key is registered as a Vapi credential.
 * Returns the credential ID so we can reference it when creating an assistant.
 * If the credential already exists, returns its existing ID.
 */
async function ensureElevenLabsCredential(): Promise<string> {
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not set')

  const vapiKey = process.env.VAPI_API_KEY
  if (!vapiKey) throw new Error('VAPI_API_KEY is not set')

  const headers = {
    Authorization: `Bearer ${vapiKey}`,
    'Content-Type': 'application/json',
  }

  // Check if credential already exists
  const listRes = await fetch(`${VAPI_API_URL}/credential`, { headers })
  if (!listRes.ok) throw new Error(`Failed to list Vapi credentials: ${listRes.status}`)
  const existing = await listRes.json() as Array<{ id: string; provider: string }>
  const found = existing.find((c) => c.provider === '11labs')
  if (found) return found.id

  // Register it
  const createRes = await fetch(`${VAPI_API_URL}/credential`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ provider: '11labs', apiKey }),
  })
  if (!createRes.ok) {
    const body = await createRes.text()
    throw new Error(`Failed to register ElevenLabs credential with Vapi: ${createRes.status} — ${body}`)
  }
  const created = await createRes.json() as { id: string }
  return created.id
}

export async function createVapiAssistant(params: {
  doctorId: string
  voiceId: string
  systemPrompt: string
  fullName: string
  lastName: string
}): Promise<string> {
  const { doctorId, voiceId, systemPrompt, fullName, lastName } = params
  const supabase = createServiceRoleClient()

  const assistantPayload = {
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
    maxDurationSeconds: 600, // 10 minutes
    silenceTimeoutSeconds: 30,
    responseDelaySeconds: 0,
  }

  const response = await fetch(`${VAPI_API_URL}/assistant`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.VAPI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(assistantPayload),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Vapi assistant creation failed: ${response.status} — ${body}`)
  }

  const data = await response.json() as { id: string }
  const assistantId = data.id

  // Persist assistant_id and mark fully ready
  const { error } = await supabase
    .from('doctor_profiles')
    .update({
      vapi_assistant_id: assistantId,
      voice_cloning_status: 'ready',
    })
    .eq('id', doctorId)

  if (error) {
    throw new Error(`Failed to save vapi_assistant_id to DB: ${error.message}`)
  }

  return assistantId
}
