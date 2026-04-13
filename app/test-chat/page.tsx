'use client'

import { useState, useRef } from 'react'
import PageTransition from '@/components/prelude/PageTransition'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

export default function TestChatPage() {
  const [doctorId, setDoctorId] = useState('')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [sessionToken, setSessionToken] = useState<string | undefined>(undefined)
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [remaining, setRemaining] = useState<number | null>(null)
  const assistantBufferRef = useRef('')

  async function sendMessage() {
    if (!doctorId.trim() || !input.trim() || loading) return

    const userMessage: Message = { role: 'user', content: input.trim() }
    const nextMessages = [...messages, userMessage]
    setMessages(nextMessages)
    setInput('')
    setLoading(true)
    setError('')
    assistantBufferRef.current = ''

    // Add a placeholder assistant message to stream into
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorId: doctorId.trim(),
          messages: nextMessages,
          sessionToken,
          sessionId,
        }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? `HTTP ${res.status}`)
      }

      // Capture session token, session id, and messages-remaining from headers
      const token = res.headers.get('X-Session-Token')
      if (token) setSessionToken(token)
      const sid = res.headers.get('X-Session-Id')
      if (sid) setSessionId(sid)
      const rem = res.headers.get('X-Messages-Remaining')
      if (rem !== null) setRemaining(Number(rem))

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No response body')

      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        assistantBufferRef.current += chunk
        const buffered = assistantBufferRef.current
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'assistant', content: buffered }
          return updated
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      // Remove empty assistant placeholder on error
      setMessages((prev) =>
        prev[prev.length - 1]?.content === '' ? prev.slice(0, -1) : prev
      )
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setMessages([])
    setSessionToken(undefined)
    setSessionId(undefined)
    setRemaining(null)
    setError('')
  }

  return (
    <PageTransition>
    <div style={{ fontFamily: 'monospace', maxWidth: 700, margin: '40px auto', padding: '0 16px' }}>
      <h1>Chat API Test</h1>

      <div style={{ marginBottom: 12 }}>
        <label>
          Doctor ID:{' '}
          <input
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            placeholder="uuid"
            style={{ width: 320, padding: '4px 8px' }}
          />
        </label>
        <button onClick={reset} style={{ marginLeft: 8 }}>
          Reset session
        </button>
      </div>

      {sessionToken && (
        <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
          token: {sessionToken}<br />
          {sessionId && <>session id: {sessionId}<br /></>}
          {remaining !== null && `messages remaining: ${remaining}`}
        </div>
      )}

      <div
        style={{
          border: '1px solid #ccc',
          height: 400,
          overflowY: 'auto',
          padding: 12,
          marginBottom: 12,
          background: '#fafafa',
        }}
      >
        {messages.length === 0 && (
          <div style={{ color: '#999' }}>No messages yet.</div>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <strong>{m.role === 'user' ? 'You' : 'Doctor AI'}:</strong>{' '}
            <span style={{ whiteSpace: 'pre-wrap' }}>{m.content}</span>
          </div>
        ))}
        {loading && !messages[messages.length - 1]?.content && (
          <div style={{ color: '#999' }}>...</div>
        )}
      </div>

      {error && (
        <div style={{ color: 'red', marginBottom: 8 }}>Error: {error}</div>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message and press Enter"
          style={{ flex: 1, padding: '6px 8px' }}
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading || !doctorId.trim() || !input.trim()}>
          Send
        </button>
      </div>
    </div>
    </PageTransition>
  )
}
