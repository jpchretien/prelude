'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import DoctorAvatar from '@/components/medemo/DoctorAvatar'
import LoadingScreen from '@/components/medemo/LoadingScreen'
import { getSpecialtyColor } from '@/lib/specialty'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface Props {
  doctorId: string
  doctorName: string
  specialty: string
  clinicName: string | null
  location: string | null
  bedsideManner: string | null
}

const MAX_MESSAGES = 20

function TypingIndicator({ color }: { color: string }) {
  return (
    <div className="flex items-end gap-3 mb-4">
      <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
        <svg width="32" height="32" viewBox="0 0 80 80" fill="none">
          <circle cx="40" cy="40" r="40" fill={color} opacity="0.15" />
          <ellipse cx="40" cy="34" rx="11" ry="13" fill="#FDFAF6" />
          <ellipse cx="40" cy="23" rx="11" ry="5" fill={color} opacity="0.6" />
          <circle cx="35" cy="33" r="1.5" fill={color} opacity="0.8" />
          <circle cx="45" cy="33" r="1.5" fill={color} opacity="0.8" />
          <path d="M35 39 Q40 43 45 39" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
        </svg>
      </div>
      <div
        className="flex items-center gap-1.5 px-4 py-3"
        style={{
          backgroundColor: 'var(--md-surface)',
          borderRadius: '18px 18px 18px 4px',
          boxShadow: '0 2px 12px rgba(45,45,45,0.08)',
        }}
      >
        <span className="w-2 h-2 rounded-full md-typing-dot" style={{ backgroundColor: color }} />
        <span className="w-2 h-2 rounded-full md-typing-dot" style={{ backgroundColor: color }} />
        <span className="w-2 h-2 rounded-full md-typing-dot" style={{ backgroundColor: color }} />
      </div>
    </div>
  )
}

export default function DemoClient({
  doctorId,
  doctorName,
  specialty,
  clinicName,
  location,
  bedsideManner,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isInitializing, setIsInitializing] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [messagesRemaining, setMessagesRemaining] = useState(MAX_MESSAGES)
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [limitReached, setLimitReached] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const color = getSpecialtyColor(specialty)
  const firstName = doctorName.split(' ')[0]

  // Simulate initialization delay for loading screen
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitializing(false)
      // Add greeting message
      setMessages([
        {
          role: 'assistant',
          content: `Hi, I'm Dr. ${doctorName.split(' ').pop()}. It's great to meet you. What can I help you with today? Feel free to ask me anything about my practice, my approach to care, or what you can expect from an appointment with me.`,
        },
      ])
    }, 2200)
    return () => clearTimeout(timer)
  }, [doctorName])

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading || limitReached) return
    if (messagesRemaining <= 0) {
      setLimitReached(true)
      return
    }

    const userMessage: Message = { role: 'user', content: input.trim() }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)
    setIsTyping(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorId,
          messages: newMessages,
          ...(sessionToken ? { sessionToken } : {}),
          ...(sessionId ? { sessionId } : {}),
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        if (res.status === 429) {
          setLimitReached(true)
          setIsTyping(false)
          setIsLoading(false)
          return
        }
        throw new Error(err.error ?? 'Something went wrong')
      }

      // Read session headers
      const newToken = res.headers.get('X-Session-Token')
      const newSessionId = res.headers.get('X-Session-Id')
      const remaining = res.headers.get('X-Messages-Remaining')
      if (newToken && !sessionToken) setSessionToken(newToken)
      if (newSessionId && !sessionId) setSessionId(newSessionId)
      if (remaining) setMessagesRemaining(parseInt(remaining, 10))

      // Stream response
      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ''

      setIsTyping(false)
      setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          assistantContent += chunk
          setMessages((prev) => {
            const updated = [...prev]
            updated[updated.length - 1] = { role: 'assistant', content: assistantContent }
            return updated
          })
        }
      }
    } catch (err) {
      setIsTyping(false)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Something went wrong on our end — let's try that again.`,
        },
      ])
    } finally {
      setIsLoading(false)
      setIsTyping(false)
    }
  }, [input, isLoading, limitReached, messages, messagesRemaining, doctorId, sessionToken, sessionId])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [input])

  if (isInitializing) {
    return <LoadingScreen message="Getting your demo ready..." />
  }

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ backgroundColor: 'var(--md-bg)' }}
    >
      {/* ── Left sidebar — Doctor info ── */}
      <aside
        className="hidden md:flex flex-col w-[340px] flex-shrink-0 p-6 overflow-y-auto"
        style={{
          backgroundColor: 'var(--md-surface)',
          borderRight: '1px solid rgba(232,224,213,0.6)',
        }}
      >
        {/* Back link */}
        <Link
          href={`/doctor/${doctorId}`}
          className="inline-flex items-center gap-2 mb-6 text-sm transition-opacity hover:opacity-70"
          style={{
            color: 'var(--md-text-secondary)',
            fontFamily: 'var(--font-plus-jakarta)',
            textDecoration: 'none',
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
          View full profile
        </Link>

        {/* Doctor card */}
        <div className="flex flex-col items-center text-center mb-6">
          <DoctorAvatar specialty={specialty} size={96} />
          <h2
            className="mt-4 text-lg font-semibold"
            style={{ fontFamily: 'var(--font-lora)', color: 'var(--md-text)' }}
          >
            Dr. {doctorName}
          </h2>
          <span
            className="inline-block text-xs font-semibold px-3 py-1 rounded-full mt-2"
            style={{
              backgroundColor: `${color}18`,
              color,
              fontFamily: 'var(--font-plus-jakarta)',
            }}
          >
            {specialty}
          </span>
          {clinicName && (
            <p
              className="mt-2 text-sm"
              style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
            >
              {clinicName}
            </p>
          )}
          {location && (
            <p
              className="text-xs mt-1"
              style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
            >
              {location}
            </p>
          )}
        </div>

        {/* Disclaimer */}
        <div
          className="rounded-[14px] p-4 mb-4"
          style={{
            backgroundColor: `${color}0D`,
            border: `1.5px solid ${color}25`,
          }}
        >
          <div className="flex items-start gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p
              className="text-xs leading-relaxed"
              style={{ color, fontFamily: 'var(--font-plus-jakarta)' }}
            >
              This is an AI demo, not medical advice. Dr. {firstName} cannot diagnose or prescribe in this conversation.
            </p>
          </div>
        </div>

        {/* Message counter */}
        <div
          className="flex items-center justify-between text-xs py-3 px-4 rounded-[10px]"
          style={{
            backgroundColor: 'var(--md-bg)',
            fontFamily: 'var(--font-plus-jakarta)',
            color: 'var(--md-text-secondary)',
          }}
        >
          <span>Messages remaining</span>
          <span
            className="font-bold"
            style={{ color: messagesRemaining <= 5 ? '#F4736A' : 'var(--md-text)' }}
          >
            {messagesRemaining} / {MAX_MESSAGES}
          </span>
        </div>
      </aside>

      {/* ── Right panel — Chat ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <div
          className="md:hidden flex items-center gap-3 px-4 py-3"
          style={{
            backgroundColor: 'var(--md-surface)',
            borderBottom: '1px solid rgba(232,224,213,0.6)',
          }}
        >
          <DoctorAvatar specialty={specialty} size={40} />
          <div className="flex-1 min-w-0">
            <p
              className="text-sm font-semibold truncate"
              style={{ color: 'var(--md-text)', fontFamily: 'var(--font-plus-jakarta)' }}
            >
              Dr. {doctorName}
            </p>
            <p
              className="text-xs truncate"
              style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
            >
              {specialty}
            </p>
          </div>
          <span
            className="text-xs font-semibold"
            style={{ color: messagesRemaining <= 5 ? '#F4736A' : 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
          >
            {messagesRemaining} left
          </span>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
          <div className="max-w-2xl mx-auto">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex items-end gap-3 mb-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar — only for assistant */}
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                    <svg width="32" height="32" viewBox="0 0 80 80" fill="none">
                      <circle cx="40" cy="40" r="40" fill={color} opacity="0.15" />
                      <ellipse cx="40" cy="34" rx="11" ry="13" fill="#FDFAF6" />
                      <ellipse cx="40" cy="23" rx="11" ry="5" fill={color} opacity="0.6" />
                      <circle cx="35" cy="33" r="1.5" fill={color} opacity="0.8" />
                      <circle cx="45" cy="33" r="1.5" fill={color} opacity="0.8" />
                      <path d="M35 39 Q40 43 45 39" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
                    </svg>
                  </div>
                )}

                {/* Bubble */}
                <div
                  className="max-w-[75%] px-4 py-3 text-sm leading-relaxed"
                  style={{
                    fontFamily: 'var(--font-plus-jakarta)',
                    ...(msg.role === 'user'
                      ? {
                          background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                          color: '#fff',
                          borderRadius: '18px 18px 4px 18px',
                          boxShadow: '0 4px 16px rgba(244,115,106,0.20)',
                        }
                      : {
                          backgroundColor: 'var(--md-surface)',
                          color: 'var(--md-text)',
                          borderRadius: '18px 18px 18px 4px',
                          boxShadow: '0 2px 12px rgba(45,45,45,0.08)',
                        }),
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && <TypingIndicator color={color} />}

            {/* Limit reached state */}
            {limitReached && (
              <div
                className="text-center py-8 px-6 rounded-[20px] mt-4"
                style={{
                  background: `linear-gradient(135deg, ${color}0D, rgba(61,189,181,0.08))`,
                  border: `1.5px solid ${color}20`,
                }}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ background: `linear-gradient(135deg, ${color}, ${color}99)` }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <h3
                  className="font-semibold mb-2"
                  style={{ color: 'var(--md-text)', fontFamily: 'var(--font-plus-jakarta)' }}
                >
                  You&apos;ve used all 20 messages
                </h3>
                <p
                  className="text-sm mb-5"
                  style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
                >
                  Ready to book a real appointment with Dr. {firstName}?
                </p>
                <Link
                  href={`/doctor/${doctorId}`}
                  className="inline-flex items-center justify-center transition-all hover:-translate-y-0.5 text-sm font-semibold"
                  style={{
                    background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                    color: '#fff',
                    borderRadius: '20px',
                    padding: '10px 24px',
                    fontFamily: 'var(--font-plus-jakarta)',
                    textDecoration: 'none',
                    boxShadow: '0 4px 16px rgba(244,115,106,0.25)',
                  }}
                >
                  View Dr. {firstName}&apos;s profile
                </Link>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input bar */}
        {!limitReached && (
          <div
            className="px-4 md:px-8 py-4"
            style={{
              backgroundColor: 'var(--md-surface)',
              borderTop: '1px solid rgba(232,224,213,0.6)',
            }}
          >
            <div className="max-w-2xl mx-auto">
              <div
                className="flex items-end gap-3 p-3 rounded-[16px]"
                style={{
                  border: '1.5px solid var(--md-border)',
                  backgroundColor: 'var(--md-bg)',
                }}
              >
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Ask Dr. ${firstName} anything…`}
                  rows={1}
                  disabled={isLoading}
                  style={{
                    flex: 1,
                    resize: 'none',
                    border: 'none',
                    outline: 'none',
                    backgroundColor: 'transparent',
                    fontFamily: 'var(--font-plus-jakarta)',
                    fontSize: '14px',
                    color: 'var(--md-text)',
                    lineHeight: '1.5',
                    paddingTop: '4px',
                    paddingBottom: '4px',
                  }}
                />

                {/* Voice button — UI only */}
                <button
                  type="button"
                  disabled
                  title="Voice coming soon"
                  className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center opacity-40 cursor-not-allowed"
                  style={{ backgroundColor: 'var(--md-border)' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--md-text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                </button>

                {/* Send button */}
                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={isLoading || !input.trim()}
                  className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:translate-y-0"
                  style={{
                    background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                    boxShadow: input.trim() ? '0 4px 12px rgba(244,115,106,0.30)' : 'none',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>

              <p
                className="text-xs mt-2 text-center"
                style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
              >
                This is an AI demo — not medical advice &middot; Press Enter to send
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
