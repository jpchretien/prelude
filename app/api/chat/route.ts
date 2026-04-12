import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient, createServiceRoleClient } from '@/lib/supabase/server'
import { buildDoctorSystemPrompt } from '@/lib/ai/buildDoctorSystemPrompt'

if (!process.env.ANTHROPIC_API_KEY) {
  throw new Error('ANTHROPIC_API_KEY is not set in environment variables')
}

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const MAX_MESSAGES = 20

type Message = {
  role: 'user' | 'assistant'
  content: string
}

export async function POST(request: NextRequest) {
  let body: { doctorId: string; messages: Message[]; sessionToken?: string; sessionId?: string }

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { doctorId, messages, sessionToken, sessionId } = body

  if (!doctorId || !Array.isArray(messages)) {
    return NextResponse.json({ error: 'doctorId and messages are required' }, { status: 400 })
  }

  // Enforce message limit — count only user messages
  const userMessageCount = messages.filter((m) => m.role === 'user').length
  if (userMessageCount > MAX_MESSAGES) {
    return NextResponse.json({ error: 'Message limit reached' }, { status: 429 })
  }

  // Build system prompt (uses server-side Supabase client)
  let systemPrompt: string
  try {
    systemPrompt = await buildDoctorSystemPrompt(doctorId)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: `Could not load doctor profile: ${message}` }, { status: 404 })
  }

  // Resolve authenticated patient ID if any
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const patientId = user?.id ?? null

  // Use service role for all demo_sessions writes — patients may not be authenticated
  const db = createServiceRoleClient()

  const token = sessionToken ?? crypto.randomUUID()
  let currentSessionId: string | null = sessionId ?? null

  if (!sessionToken) {
    // New session — INSERT a fresh row
    const { data: newSession, error: insertError } = await db
      .from('demo_sessions')
      .insert({
        doctor_id: doctorId,
        patient_id: patientId,
        session_token: token,
        messages: [],
        message_count: 0,
        started_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (insertError) {
      console.error('demo_sessions INSERT error:', insertError.message)
    } else {
      currentSessionId = newSession.id
      console.log('demo_sessions INSERT — session id:', newSession.id)
    }
  }

  // Stream Claude response
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder()
      let assistantResponse = ''

      try {
        const claudeStream = anthropic.messages.stream({
          model: 'claude-sonnet-4-6',
          max_tokens: 512,
          system: systemPrompt,
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
        })

        for await (const chunk of claudeStream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            assistantResponse += chunk.delta.text
            controller.enqueue(encoder.encode(chunk.delta.text))
          }
        }

        // After streaming completes, persist the full updated conversation
        if (currentSessionId) {
          const updatedMessages: Message[] = [
            ...messages,
            { role: 'assistant', content: assistantResponse },
          ]
          const updatedUserCount = updatedMessages.filter((m) => m.role === 'user').length

          const { error: updateError } = await db
            .from('demo_sessions')
            .update({
              messages: updatedMessages,
              message_count: updatedUserCount,
            })
            .eq('id', currentSessionId)

          if (updateError) {
            console.error('demo_sessions UPDATE error:', updateError.message)
          } else {
            console.log(
              'demo_sessions UPDATE — session id:', currentSessionId,
              '| message_count:', updatedUserCount
            )
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Streaming error'
        controller.enqueue(encoder.encode(`\n\n[Error: ${message}]`))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Session-Token': token,
      'X-Session-Id': currentSessionId ?? '',
      'X-Messages-Remaining': String(MAX_MESSAGES - userMessageCount),
      'Transfer-Encoding': 'chunked',
    },
  })
}
