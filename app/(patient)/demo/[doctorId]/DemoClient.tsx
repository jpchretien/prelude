'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import DoctorAvatar from '@/components/prelude/DoctorAvatar'
import LoadingScreen from '@/components/prelude/LoadingScreen'
import { getSpecialtyColor } from '@/lib/specialty'
import { useVapiSession } from '@/hooks/useVapiSession'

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
  voiceCloningStatus: string | null
  vapiAssistantId: string | null
  photoSignedUrl: string | null
}

const MAX_MESSAGES = 20

// 24px inline avatar for chat bubbles
function TinyAvatar({ color }: { color: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 80 80"
      fill="none"
      style={{ flexShrink: 0, borderRadius: '50%' }}
    >
      <circle cx="40" cy="40" r="40" fill={color} opacity="0.18" />
      <path d="M18 80 C18 64 28 56 40 56 C52 56 62 64 62 80" fill={color} opacity="0.6" />
      <path d="M35 58 L40 68 L45 58" fill="white" opacity="0.85" />
      <ellipse cx="40" cy="34" rx="11" ry="13" fill="#FDFAF6" />
      <ellipse cx="40" cy="23" rx="11" ry="5" fill={color} opacity="0.6" />
      <circle cx="35.5" cy="33" r="1.5" fill={color} opacity="0.8" />
      <circle cx="44.5" cy="33" r="1.5" fill={color} opacity="0.8" />
      <path
        d="M36 39 Q40 43.5 44 39"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.8"
      />
    </svg>
  )
}

// Typing indicator — staggered bounce via md-typing-dot CSS class
function TypingIndicator({ color }: { color: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: '8px',
        marginBottom: '12px',
      }}
    >
      <TinyAvatar color={color} />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          padding: '10px 16px',
          backgroundColor: '#ffffff',
          borderRadius: '18px 18px 18px 4px',
          boxShadow: '0 2px 14px rgba(45,45,45,0.09)',
        }}
      >
        <span
          className="md-typing-dot"
          style={{
            display: 'inline-block',
            width: 7,
            height: 7,
            borderRadius: '50%',
            backgroundColor: color,
          }}
        />
        <span
          className="md-typing-dot"
          style={{
            display: 'inline-block',
            width: 7,
            height: 7,
            borderRadius: '50%',
            backgroundColor: color,
          }}
        />
        <span
          className="md-typing-dot"
          style={{
            display: 'inline-block',
            width: 7,
            height: 7,
            borderRadius: '50%',
            backgroundColor: color,
          }}
        />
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
  voiceCloningStatus,
  vapiAssistantId,
  photoSignedUrl,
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
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const color = getSpecialtyColor(specialty)
  const firstName = doctorName.split(' ').pop() ?? doctorName

  const voiceEnabled = voiceCloningStatus === 'ready' && vapiAssistantId !== null

  console.log('[DemoClient] voice_cloning_status:', voiceCloningStatus, '| vapi_assistant_id:', vapiAssistantId, '| voiceEnabled:', voiceEnabled)

  const { status: voiceStatus, error: voiceError, startCall, stopCall } = useVapiSession()
  const isVoiceActive = voiceStatus === 'active' || voiceStatus === 'connecting'

  const handleMicClick = useCallback(() => {
    console.log('[DemoClient] mic button clicked | voiceStatus:', voiceStatus, '| vapiAssistantId:', vapiAssistantId)
    if (isVoiceActive) {
      stopCall()
    } else {
      startCall(vapiAssistantId ?? '')
    }
  }, [voiceStatus, vapiAssistantId, isVoiceActive, startCall, stopCall])

  // Initialization — show loading screen then greet
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitializing(false)
      setMessages([
        {
          role: 'assistant',
          content: `Hi, I'm Dr. ${doctorName.split(' ').pop()}. It's great to meet you. What can I help you with today? Feel free to ask me anything about my practice, my approach to care, or what you can expect from an appointment with me.`,
        },
      ])
    }, 2200)
    return () => clearTimeout(timer)
  }, [doctorName])

  // Auto-scroll to latest message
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
        if (res.status === 429) {
          setLimitReached(true)
          setIsTyping(false)
          setIsLoading(false)
          return
        }
        const err = await res.json().catch(() => ({}))
        throw new Error((err as { error?: string }).error ?? 'Something went wrong')
      }

      const newToken = res.headers.get('X-Session-Token')
      const newSessionId = res.headers.get('X-Session-Id')
      const remaining = res.headers.get('X-Messages-Remaining')
      if (newToken && !sessionToken) setSessionToken(newToken)
      if (newSessionId && !sessionId) setSessionId(newSessionId)
      if (remaining) setMessagesRemaining(parseInt(remaining, 10))

      // Stream the response
      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ''

      setIsTyping(false)
      setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          assistantContent += decoder.decode(value, { stream: true })
          setMessages((prev) => {
            const updated = [...prev]
            updated[updated.length - 1] = {
              role: 'assistant',
              content: assistantContent,
            }
            return updated
          })
        }
      }
    } catch {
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
  }, [
    input,
    isLoading,
    limitReached,
    messages,
    messagesRemaining,
    doctorId,
    sessionToken,
    sessionId,
  ])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // Auto-resize textarea up to 96px
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 96)}px`
    }
  }, [input])

  // Loading screen covers the full viewport while initializing
  if (isInitializing) return <LoadingScreen />

  // Index of the first assistant message — used to show name label once
  const firstAssistantIdx = messages.findIndex((m) => m.role === 'assistant')

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

      {/* ── LEFT PANEL (40%) ────────────────────────────────── */}
      <aside
        className="hidden md:flex flex-col"
        style={{
          width: '40%',
          flexShrink: 0,
          background: `linear-gradient(172deg, ${color}24 0%, ${color}10 55%, ${color}04 100%)`,
          borderRight: '1px solid rgba(232,224,213,0.5)',
          padding: '28px 28px 32px',
          overflowY: 'auto',
        }}
      >
        {/* Back link */}
        <Link
          href={`/doctor/${doctorId}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px',
            fontFamily: 'var(--font-plus-jakarta)',
            color: 'var(--md-text-secondary)',
            textDecoration: 'none',
            marginBottom: '28px',
          }}
          className="hover:opacity-70 transition-opacity"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          View full profile
        </Link>

        {/* Centered doctor info */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            flex: 1,
          }}
        >
          {/* Avatar 120px */}
          {photoSignedUrl ? (
            <img
              src={photoSignedUrl}
              alt={`Dr. ${doctorName}`}
              width={120}
              height={120}
              style={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
          ) : (
            <DoctorAvatar specialty={specialty} size={120} />
          )}

          {/* Name — Lora */}
          <h2
            style={{
              fontFamily: 'var(--font-lora)',
              fontSize: '24px',
              fontWeight: 600,
              color: 'var(--md-text)',
              marginTop: '20px',
              marginBottom: 0,
              textAlign: 'center',
              lineHeight: 1.22,
            }}
          >
            Dr. {doctorName}
          </h2>

          {/* Specialty badge */}
          <span
            style={{
              display: 'inline-block',
              marginTop: '10px',
              padding: '4px 14px',
              borderRadius: '50px',
              backgroundColor: `${color}1e`,
              color,
              fontSize: '12px',
              fontFamily: 'var(--font-plus-jakarta)',
              fontWeight: 600,
            }}
          >
            {specialty}
          </span>

          {/* Warm gradient divider */}
          <div
            style={{
              width: '100%',
              height: '1px',
              background: `linear-gradient(90deg, transparent, ${color}50, transparent)`,
              margin: '22px 0',
            }}
          />

          {/* Clinic + location */}
          {(clinicName || location) && (
            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '7px',
                marginBottom: '24px',
              }}
            >
              {clinicName && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '13px',
                    color: 'var(--md-text-secondary)',
                    fontFamily: 'var(--font-plus-jakarta)',
                  }}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flexShrink: 0 }}
                  >
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  {clinicName}
                </div>
              )}
              {location && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '13px',
                    color: 'var(--md-text-secondary)',
                    fontFamily: 'var(--font-plus-jakarta)',
                  }}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flexShrink: 0 }}
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {location}
                </div>
              )}
            </div>
          )}

          {/* Disclaimer */}
          <p
            style={{
              fontSize: '12px',
              color: 'var(--md-text-secondary)',
              fontFamily: 'var(--font-plus-jakarta)',
              lineHeight: 1.65,
              textAlign: 'center',
            }}
          >
            This is an AI demo of Dr.{' '}
            {firstName}. Not a substitute for real medical advice.
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div
        className="md:hidden"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 16px',
          backgroundColor: 'var(--md-bg)',
          borderBottom: '1px solid var(--md-border)',
        }}
      >
        {photoSignedUrl ? (
          <img
            src={photoSignedUrl}
            alt={`Dr. ${doctorName}`}
            width={36}
            height={36}
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
        ) : (
          <DoctorAvatar specialty={specialty} size={36} />
        )}
        <div style={{ flex: 1 }}>
          <p
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: 'var(--md-text)',
              fontFamily: 'var(--font-plus-jakarta)',
              margin: 0,
              lineHeight: 1.3,
            }}
          >
            Dr. {doctorName}
          </p>
          <p
            style={{
              fontSize: '12px',
              color: 'var(--md-text-secondary)',
              fontFamily: 'var(--font-plus-jakarta)',
              margin: 0,
            }}
          >
            {specialty}
          </p>
        </div>
        <span
          style={{
            fontSize: '12px',
            fontFamily: 'var(--font-plus-jakarta)',
            fontWeight: 600,
            color: messagesRemaining <= 5 ? '#F4736A' : 'var(--md-text-secondary)',
          }}
        >
          {messagesRemaining} left
        </span>
      </div>

      {/* ── RIGHT PANEL (60%) ───────────────────────────────── */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backgroundColor: 'var(--md-bg)',
        }}
      >
        {/* Chat header — message counter top-right */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            padding: '10px 24px',
            borderBottom: '1px solid rgba(232,224,213,0.5)',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '12px',
              fontFamily: 'var(--font-plus-jakarta)',
              fontWeight: 500,
              color: messagesRemaining <= 5 ? '#F4736A' : 'var(--md-text-secondary)',
              transition: 'color 0.3s',
            }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            {messagesRemaining} message{messagesRemaining === 1 ? '' : 's'} remaining
          </div>
        </div>

        {/* ── Messages area ─────────────────────────── */}
        <div
          style={{ flex: 1, overflowY: 'auto', padding: '24px 24px 12px' }}
          className="md:pt-6"
        >
          <div style={{ maxWidth: '580px', margin: '0 auto' }}>

            {messages.map((msg, i) => {
              if (msg.role === 'user') {
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      marginBottom: '12px',
                    }}
                  >
                    <div
                      style={{
                        maxWidth: '78%',
                        padding: '11px 16px',
                        background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                        color: '#ffffff',
                        borderRadius: '18px 18px 4px 18px',
                        boxShadow: '0 4px 16px rgba(244,115,106,0.20)',
                        fontSize: '15px',
                        fontFamily: 'var(--font-plus-jakarta)',
                        lineHeight: 1.55,
                      }}
                    >
                      {msg.content}
                    </div>
                  </div>
                )
              }

              // Assistant message
              const isFirst = i === firstAssistantIdx
              return (
                <div key={i} style={{ marginBottom: '12px' }}>
                  {/* Doctor name — first message only */}
                  {isFirst && (
                    <p
                      style={{
                        fontSize: '11px',
                        fontFamily: 'var(--font-plus-jakarta)',
                        fontWeight: 700,
                        color,
                        marginBottom: '4px',
                        marginLeft: '34px',
                        letterSpacing: '0.02em',
                      }}
                    >
                      Dr. {firstName}
                    </p>
                  )}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-end',
                      gap: '10px',
                    }}
                  >
                    <TinyAvatar color={color} />
                    <div
                      style={{
                        maxWidth: '78%',
                        padding: '11px 16px',
                        backgroundColor: '#ffffff',
                        color: 'var(--md-text)',
                        borderRadius: '18px 18px 18px 4px',
                        boxShadow: '0 2px 14px rgba(45,45,45,0.09)',
                        fontSize: '15px',
                        fontFamily: 'var(--font-plus-jakarta)',
                        lineHeight: 1.6,
                      }}
                    >
                      {msg.content}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Typing indicator */}
            {isTyping && <TypingIndicator color={color} />}

            {/* ── End state card ─────────────────────── */}
            {limitReached && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '36px 28px',
                  borderRadius: '20px',
                  marginTop: '20px',
                  background: `linear-gradient(145deg, ${color}0f, rgba(61,189,181,0.07))`,
                  border: `1.5px solid ${color}28`,
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${color}, ${color}99)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 18px',
                  }}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-lora)',
                    fontSize: '21px',
                    fontWeight: 600,
                    color: 'var(--md-text)',
                    marginBottom: '10px',
                    lineHeight: 1.25,
                  }}
                >
                  Ready to book a real appointment?
                </h3>

                <p
                  style={{
                    fontSize: '14px',
                    fontFamily: 'var(--font-plus-jakarta)',
                    color: 'var(--md-text-secondary)',
                    lineHeight: 1.65,
                    marginBottom: '22px',
                    maxWidth: '340px',
                    margin: '0 auto 22px',
                  }}
                >
                  You&apos;ve had a great conversation with Dr.{' '}
                  {firstName}. Take the next step and book a real appointment.
                </p>

                <Link
                  href={`/doctor/${doctorId}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                    color: '#ffffff',
                    borderRadius: '50px',
                    padding: '13px 32px',
                    fontSize: '15px',
                    fontFamily: 'var(--font-plus-jakarta)',
                    fontWeight: 700,
                    textDecoration: 'none',
                    boxShadow: '0 5px 18px rgba(244,115,106,0.30)',
                  }}
                  className="hover:-translate-y-0.5 transition-transform"
                >
                  View Dr. {firstName}&apos;s profile
                </Link>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* ── Voice error banner ─────────────────────── */}
        {voiceError && (
          <div
            style={{
              margin: '0 24px 4px',
              padding: '10px 16px',
              borderRadius: '10px',
              backgroundColor: '#FFF0EF',
              border: '1.5px solid #F4736A',
              fontSize: '13px',
              fontFamily: 'var(--font-plus-jakarta)',
              color: '#c0392b',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexShrink: 0,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F4736A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span><strong>Voice error:</strong> {voiceError}</span>
          </div>
        )}

        {/* ── Voice active indicator ─────────────────── */}
        {isVoiceActive && (
          <div
            style={{
              margin: '0 24px 4px',
              padding: '10px 16px',
              borderRadius: '10px',
              backgroundColor: `${color}12`,
              border: `1.5px solid ${color}40`,
              fontSize: '13px',
              fontFamily: 'var(--font-plus-jakarta)',
              color,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexShrink: 0,
            }}
          >
            <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', backgroundColor: color, animation: 'pulse 1.5s infinite' }} />
            {voiceStatus === 'connecting' ? 'Connecting voice session…' : `Voice session active with Dr. ${firstName} — click mic to end`}
          </div>
        )}

        {/* ── Input bar ──────────────────────────────── */}
        {!limitReached && (
          <div
            style={{
              padding: '14px 24px 20px',
              backgroundColor: 'var(--md-bg)',
              borderTop: '1px solid rgba(232,224,213,0.5)',
              flexShrink: 0,
            }}
          >
            <div style={{ maxWidth: '580px', margin: '0 auto' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '8px',
                }}
              >
                {/* Pill-shaped input field */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: '10px 18px',
                    borderRadius: '50px',
                    border: '1.5px solid var(--md-border)',
                    backgroundColor: 'var(--md-bg)',
                    boxShadow: '0 2px 8px rgba(45,45,45,0.05)',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                  }}
                >
                  <textarea
                    ref={inputRef}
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
                      fontSize: '15px',
                      color: 'var(--md-text)',
                      lineHeight: '1.5',
                      maxHeight: '96px',
                      overflowY: 'auto',
                    }}
                  />
                </div>

                {/* Mic button — enabled when voice_cloning_status === 'ready' and vapi_assistant_id is set */}
                <button
                  type="button"
                  disabled={!voiceEnabled || voiceStatus === 'connecting'}
                  onClick={handleMicClick}
                  title={
                    !voiceEnabled
                      ? 'Voice coming soon'
                      : isVoiceActive
                      ? 'End voice session'
                      : 'Start voice conversation'
                  }
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: isVoiceActive ? `2px solid ${color}` : '1.5px solid var(--md-border)',
                    backgroundColor: isVoiceActive ? `${color}28` : voiceEnabled ? `${color}18` : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: voiceEnabled && voiceStatus !== 'connecting' ? 'pointer' : 'not-allowed',
                    opacity: voiceEnabled ? 1 : 0.38,
                    flexShrink: 0,
                    transition: 'all 0.2s',
                  }}
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={voiceEnabled ? color : 'var(--md-text-secondary)'}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                </button>

                {/* Send button — coral, arrow icon */}
                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={isLoading || !input.trim()}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background:
                      input.trim()
                        ? 'linear-gradient(135deg, #F4736A, #F9A842)'
                        : '#E8E0D5',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
                    boxShadow: input.trim()
                      ? '0 4px 14px rgba(244,115,106,0.30)'
                      : 'none',
                    transition: 'all 0.2s',
                    flexShrink: 0,
                    opacity: isLoading ? 0.65 : 1,
                  }}
                  className={input.trim() && !isLoading ? 'hover:-translate-y-0.5' : ''}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={input.trim() ? 'white' : 'var(--md-text-secondary)'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>

              <p
                style={{
                  fontSize: '11px',
                  color: 'var(--md-text-secondary)',
                  fontFamily: 'var(--font-plus-jakarta)',
                  textAlign: 'center',
                  marginTop: '8px',
                }}
              >
                AI demo — not medical advice &middot; Enter to send
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
