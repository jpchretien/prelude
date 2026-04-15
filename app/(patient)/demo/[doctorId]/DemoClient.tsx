'use client'

import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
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

// Pure easeInOut tween — no spring, no bounce
const AVATAR_TRANSITION = { duration: 1.2, ease: 'easeInOut' } as const

// Fade durations
const FADE_OUT = { duration: 0.6, ease: 'easeInOut' } as const
const FADE_IN_DELAYED = { duration: 0.6, ease: 'easeInOut', delay: 1.2 } as const

// The single source of truth for avatar content — used inside layoutId wrappers
function AvatarContent({
  photoSignedUrl,
  doctorName,
  specialty,
}: {
  photoSignedUrl: string | null
  doctorName: string
  specialty: string
}) {
  if (photoSignedUrl) {
    return (
      <img
        src={photoSignedUrl}
        alt={`Dr. ${doctorName}`}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    )
  }
  return <DoctorAvatar specialty={specialty} fill />
}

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
      <path d="M36 39 Q40 43.5 44 39" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
    </svg>
  )
}

function TypingIndicator({ color }: { color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', marginBottom: '12px' }}>
      <TinyAvatar color={color} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '10px 16px', backgroundColor: '#ffffff', borderRadius: '18px 18px 18px 4px', boxShadow: '0 2px 14px rgba(45,45,45,0.09)' }}>
        <span className="md-typing-dot" style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', backgroundColor: color }} />
        <span className="md-typing-dot" style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', backgroundColor: color }} />
        <span className="md-typing-dot" style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', backgroundColor: color }} />
      </div>
    </div>
  )
}

function ModeToggle({
  isVoiceMode,
  onChat,
  onVoice,
  color,
}: {
  isVoiceMode: boolean
  onChat: () => void
  onVoice: () => void
  color: string
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'rgba(232,224,213,0.35)', borderRadius: '50px', padding: '3px', gap: '2px' }}>
      <button
        onClick={onChat}
        style={{
          padding: '6px 18px', borderRadius: '50px', border: 'none',
          backgroundColor: !isVoiceMode ? '#ffffff' : 'transparent',
          boxShadow: !isVoiceMode ? '0 1px 6px rgba(45,45,45,0.10)' : 'none',
          color: !isVoiceMode ? 'var(--md-text)' : 'var(--md-text-secondary)',
          fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600,
          cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px',
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        Chat
      </button>
      <button
        onClick={onVoice}
        style={{
          padding: '6px 18px', borderRadius: '50px', border: 'none',
          backgroundColor: isVoiceMode ? '#ffffff' : 'transparent',
          boxShadow: isVoiceMode ? `0 1px 6px ${color}30` : 'none',
          color: isVoiceMode ? color : 'var(--md-text-secondary)',
          fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600,
          cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px',
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="22" />
        </svg>
        Voice
      </button>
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
  const [voiceInput, setVoiceInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isInitializing, setIsInitializing] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [messagesRemaining, setMessagesRemaining] = useState(MAX_MESSAGES)
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [limitReached, setLimitReached] = useState(false)
  const [isVoiceMode, setIsVoiceMode] = useState(false)
  const [voiceSessionEnded, setVoiceSessionEnded] = useState(false)
  const [showWarningToast, setShowWarningToast] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const voiceInputRef = useRef<HTMLTextAreaElement>(null)
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const color = getSpecialtyColor(specialty)
  const firstName = doctorName.split(' ').pop() ?? doctorName

  const voiceEnabled = voiceCloningStatus === 'ready' && vapiAssistantId !== null

  console.log('[DemoClient] voice_cloning_status:', voiceCloningStatus, '| vapi_assistant_id:', vapiAssistantId, '| voiceEnabled:', voiceEnabled)

  const { status: voiceStatus, isSpeaking, error: voiceError, startCall, stopCall, say } = useVapiSession()
  const isVoiceActive = voiceStatus === 'active' || voiceStatus === 'connecting'

  const voiceStatusText = useMemo(() => {
    if (voiceStatus === 'connecting') return 'Connecting...'
    if (voiceStatus === 'active' && isSpeaking) return `Dr. ${firstName} is speaking...`
    if (voiceStatus === 'active') return 'Listening...'
    return 'Connected'
  }, [voiceStatus, isSpeaking, firstName])

  const handleMicClick = useCallback(() => {
    if (isVoiceActive) { stopCall() } else { startCall(vapiAssistantId ?? '') }
  }, [vapiAssistantId, isVoiceActive, startCall, stopCall])

  const clearVoiceTimers = useCallback(() => {
    if (warningTimerRef.current) { clearTimeout(warningTimerRef.current); warningTimerRef.current = null }
    if (inactivityTimerRef.current) { clearTimeout(inactivityTimerRef.current); inactivityTimerRef.current = null }
    setShowWarningToast(false)
  }, [])

  const resetInactivityTimer = useCallback(() => {
    if (warningTimerRef.current) { clearTimeout(warningTimerRef.current); warningTimerRef.current = null }
    if (inactivityTimerRef.current) { clearTimeout(inactivityTimerRef.current); inactivityTimerRef.current = null }
    setShowWarningToast(false)
    warningTimerRef.current = setTimeout(() => {
      setShowWarningToast(true)
    }, 150_000)
    inactivityTimerRef.current = setTimeout(() => {
      setShowWarningToast(false)
      stopCall()
      setVoiceSessionEnded(true)
    }, 180_000)
  }, [stopCall])

  const handleSwitchToChat = useCallback(() => {
    if (isVoiceActive) stopCall()
    setIsVoiceMode(false)
    setVoiceSessionEnded(false)
    clearVoiceTimers()
  }, [isVoiceActive, stopCall, clearVoiceTimers])

  const handleSwitchToVoice = useCallback(() => {
    setIsVoiceMode(true)
  }, [])

  const handleResumeSession = useCallback(() => {
    setVoiceSessionEnded(false)
    resetInactivityTimer()
    startCall(vapiAssistantId ?? '')
  }, [resetInactivityTimer, startCall, vapiAssistantId])

  // Initialization
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitializing(false)
      setMessages([{
        role: 'assistant',
        content: `Hi, I'm Dr. ${doctorName.split(' ').pop()}. It's great to meet you. What can I help you with today? Feel free to ask me anything about my practice, my approach to care, or what you can expect from an appointment with me.`,
      }])
    }, 2200)
    return () => clearTimeout(timer)
  }, [doctorName])

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  // Chat mode send (streaming)
  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading || limitReached) return
    if (messagesRemaining <= 0) { setLimitReached(true); return }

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
        body: JSON.stringify({ doctorId, messages: newMessages, ...(sessionToken ? { sessionToken } : {}), ...(sessionId ? { sessionId } : {}) }),
      })

      if (!res.ok) {
        if (res.status === 429) { setLimitReached(true); setIsTyping(false); setIsLoading(false); return }
        const err = await res.json().catch(() => ({}))
        throw new Error((err as { error?: string }).error ?? 'Something went wrong')
      }

      const newToken = res.headers.get('X-Session-Token')
      const newSessionId = res.headers.get('X-Session-Id')
      const remaining = res.headers.get('X-Messages-Remaining')
      if (newToken && !sessionToken) setSessionToken(newToken)
      if (newSessionId && !sessionId) setSessionId(newSessionId)
      if (remaining) setMessagesRemaining(parseInt(remaining, 10))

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
            updated[updated.length - 1] = { role: 'assistant', content: assistantContent }
            return updated
          })
        }
      }
    } catch {
      setIsTyping(false)
      setMessages((prev) => [...prev, { role: 'assistant', content: `Something went wrong on our end — let's try that again.` }])
    } finally {
      setIsLoading(false)
      setIsTyping(false)
    }
  }, [input, isLoading, limitReached, messages, messagesRemaining, doctorId, sessionToken, sessionId])

  // Voice mode text send — collects full response then speaks it
  const sendVoiceText = useCallback(async () => {
    if (!voiceInput.trim() || isLoading || limitReached) return
    if (messagesRemaining <= 0) { setLimitReached(true); return }
    resetInactivityTimer()

    const userMessage: Message = { role: 'user', content: voiceInput.trim() }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setVoiceInput('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorId, messages: newMessages, ...(sessionToken ? { sessionToken } : {}), ...(sessionId ? { sessionId } : {}) }),
      })

      if (!res.ok) {
        if (res.status === 429) { setLimitReached(true); setIsLoading(false); return }
        const err = await res.json().catch(() => ({}))
        throw new Error((err as { error?: string }).error ?? 'Something went wrong')
      }

      const newToken = res.headers.get('X-Session-Token')
      const newSessionId = res.headers.get('X-Session-Id')
      const remaining = res.headers.get('X-Messages-Remaining')
      if (newToken && !sessionToken) setSessionToken(newToken)
      if (newSessionId && !sessionId) setSessionId(newSessionId)
      if (remaining) setMessagesRemaining(parseInt(remaining, 10))

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let fullText = ''
      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          fullText += decoder.decode(value, { stream: true })
        }
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: fullText }])
      if (fullText && isVoiceActive) say(fullText)
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Something went wrong — let's try that again.` }])
    } finally {
      setIsLoading(false)
    }
  }, [voiceInput, isLoading, limitReached, messages, messagesRemaining, doctorId, sessionToken, sessionId, isVoiceActive, say, resetInactivityTimer])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }
  const handleVoiceKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendVoiceText() }
  }

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 96)}px`
    }
  }, [input])

  useEffect(() => {
    if (voiceInputRef.current) {
      voiceInputRef.current.style.height = 'auto'
      voiceInputRef.current.style.height = `${Math.min(voiceInputRef.current.scrollHeight, 72)}px`
    }
  }, [voiceInput])

  // Start inactivity timer when voice session becomes active; clear on exit
  useEffect(() => {
    if (isVoiceMode && isVoiceActive) {
      resetInactivityTimer()
    } else {
      clearVoiceTimers()
      if (!isVoiceMode) setVoiceSessionEnded(false)
    }
    return clearVoiceTimers
  }, [isVoiceMode, isVoiceActive, resetInactivityTimer, clearVoiceTimers])

  // Reset timer on speech-start / speech-end events
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isVoiceMode && isVoiceActive) resetInactivityTimer()
  }, [isSpeaking])

  if (isInitializing) return <LoadingScreen />

  const firstAssistantIdx = messages.findIndex((m) => m.role === 'assistant')

  // Helpers for per-element voice-mode transitions.
  // On entry (isVoiceMode=true): staggered fade-in starting after avatar arrives.
  // On exit (isVoiceMode=false): quick fade-out together.
  const voiceFadeIn = (delay: number) =>
    isVoiceMode
      ? { duration: 0.5, ease: 'easeInOut' as const, delay }
      : { duration: 0.3, ease: 'easeInOut' as const }

  return (
    <LayoutGroup>
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── LEFT PANEL ──────────────────────────────────────── */}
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
          {/* Back link — fades with sidebar content */}
          <motion.div
            initial={false}
            animate={{ opacity: isVoiceMode ? 0 : 1 }}
            transition={isVoiceMode ? FADE_OUT : FADE_IN_DELAYED}
            style={{ pointerEvents: isVoiceMode ? 'none' : 'auto', marginBottom: '28px' }}
          >
            <Link
              href={`/doctor/${doctorId}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', color: 'var(--md-text-secondary)', textDecoration: 'none' }}
              className="hover:opacity-70 transition-opacity"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
              View full profile
            </Link>
          </motion.div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>

            {/*
              120×120 placeholder — keeps sidebar layout stable while the avatar glides.
              The motion.div with layoutId only exists when NOT in voice mode.
              When isVoiceMode changes to true it unmounts → framer-motion snapshots it.
              The voice-center motion.div (same layoutId) then mounts and glides in from that snapshot.
            */}
            <div style={{ width: 120, height: 120, flexShrink: 0, position: 'relative' }}>
              {!isVoiceMode && (
                <motion.div
                  layoutId="doctor-avatar"
                  style={{ position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden' }}
                  transition={AVATAR_TRANSITION}
                >
                  <AvatarContent photoSignedUrl={photoSignedUrl} doctorName={doctorName} specialty={specialty} />
                </motion.div>
              )}
            </div>

            {/* Name, badge, clinic, disclaimer — all fade together */}
            <motion.div
              initial={false}
              animate={{ opacity: isVoiceMode ? 0 : 1 }}
              transition={isVoiceMode ? FADE_OUT : FADE_IN_DELAYED}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', pointerEvents: isVoiceMode ? 'none' : 'auto' }}
            >
              <h2
                style={{
                  fontFamily: 'var(--font-lora)', fontSize: '24px', fontWeight: 600,
                  color: 'var(--md-text)', marginTop: '20px', marginBottom: 0,
                  textAlign: 'center', lineHeight: 1.22,
                }}
              >
                Dr. {doctorName}
              </h2>

              <span
                style={{
                  display: 'inline-block', marginTop: '10px', padding: '4px 14px',
                  borderRadius: '50px', backgroundColor: `${color}1e`, color,
                  fontSize: '12px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600,
                }}
              >
                {specialty}
              </span>

              <div style={{ width: '100%', height: '1px', background: `linear-gradient(90deg, transparent, ${color}50, transparent)`, margin: '22px 0' }} />

              {(clinicName || location) && (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '24px' }}>
                  {clinicName && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                      </svg>
                      {clinicName}
                    </div>
                  )}
                  {location && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      {location}
                    </div>
                  )}
                </div>
              )}

              <p style={{ fontSize: '12px', color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)', lineHeight: 1.65, textAlign: 'center' }}>
                This is an AI demo of Dr. {firstName}. Not a substitute for real medical advice.
              </p>
            </motion.div>
          </div>
        </aside>

        {/* Mobile top bar */}
        <div
          className="md:hidden"
          style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 20, display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', backgroundColor: 'var(--md-bg)', borderBottom: '1px solid var(--md-border)' }}
        >
          {photoSignedUrl ? (
            <img src={photoSignedUrl} alt={`Dr. ${doctorName}`} width={36} height={36} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
          ) : (
            <DoctorAvatar specialty={specialty} size={36} />
          )}
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--md-text)', fontFamily: 'var(--font-plus-jakarta)', margin: 0, lineHeight: 1.3 }}>Dr. {doctorName}</p>
            <p style={{ fontSize: '12px', color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)', margin: 0 }}>{specialty}</p>
          </div>
          <span style={{ fontSize: '12px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600, color: messagesRemaining <= 5 ? '#F4736A' : 'var(--md-text-secondary)' }}>
            {messagesRemaining} left
          </span>
        </div>

        {/* ── RIGHT PANEL ─────────────────────────────────────── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: 'var(--md-bg)' }}>

          {/* Header — always visible (counter + toggle) */}
          <div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '10px 24px', borderBottom: '1px solid rgba(232,224,213,0.5)', flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 500, color: messagesRemaining <= 5 ? '#F4736A' : 'var(--md-text-secondary)', transition: 'color 0.3s' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {messagesRemaining} message{messagesRemaining === 1 ? '' : 's'} remaining
            </div>

            {voiceEnabled && (
              <ModeToggle isVoiceMode={isVoiceMode} onChat={handleSwitchToChat} onVoice={handleSwitchToVoice} color={color} />
            )}

            <div style={{ minWidth: voiceEnabled ? 120 : 0 }} />
          </div>

          {/*
            Content area — chat and voice panels both always mounted, absolutely positioned
            so they overlap. Opacity + pointerEvents control which is active.
            This lets both panels animate simultaneously (chat fades out as avatar glides in).
          */}
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>

            {/* ══════════════ CHAT PANEL ══════════════
                Fades out over 600ms on voice activate.
                Fades back in after 1.2s delay once avatar has returned to sidebar.
            */}
            <motion.div
              initial={false}
              animate={{ opacity: isVoiceMode ? 0 : 1 }}
              transition={isVoiceMode ? FADE_OUT : FADE_IN_DELAYED}
              style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column', overflow: 'hidden',
                pointerEvents: isVoiceMode ? 'none' : 'auto',
              }}
            >
              {/* Messages area */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px 24px 12px' }} className="md:pt-6">
                <div style={{ maxWidth: '580px', margin: '0 auto' }}>

                  {messages.map((msg, i) => {
                    if (msg.role === 'user') {
                      return (
                        <div key={i} style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
                          <div style={{ maxWidth: '78%', padding: '11px 16px', background: 'linear-gradient(135deg, #F4736A, #F9A842)', color: '#ffffff', borderRadius: '18px 18px 4px 18px', boxShadow: '0 4px 16px rgba(244,115,106,0.20)', fontSize: '15px', fontFamily: 'var(--font-plus-jakarta)', lineHeight: 1.55 }}>
                            {msg.content}
                          </div>
                        </div>
                      )
                    }
                    const isFirst = i === firstAssistantIdx
                    return (
                      <div key={i} style={{ marginBottom: '12px' }}>
                        {isFirst && (
                          <p style={{ fontSize: '11px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 700, color, marginBottom: '4px', marginLeft: '34px', letterSpacing: '0.02em' }}>
                            Dr. {firstName}
                          </p>
                        )}
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                          <TinyAvatar color={color} />
                          <div style={{ maxWidth: '78%', padding: '11px 16px', backgroundColor: '#ffffff', color: 'var(--md-text)', borderRadius: '18px 18px 18px 4px', boxShadow: '0 2px 14px rgba(45,45,45,0.09)', fontSize: '15px', fontFamily: 'var(--font-plus-jakarta)', lineHeight: 1.6 }}>
                            {msg.content}
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  {isTyping && <TypingIndicator color={color} />}

                  {limitReached && (
                    <div style={{ textAlign: 'center', padding: '36px 28px', borderRadius: '20px', marginTop: '20px', background: `linear-gradient(145deg, ${color}0f, rgba(61,189,181,0.07))`, border: `1.5px solid ${color}28` }}>
                      <div style={{ width: 52, height: 52, borderRadius: '50%', background: `linear-gradient(135deg, ${color}, ${color}99)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                        </svg>
                      </div>
                      <h3 style={{ fontFamily: 'var(--font-lora)', fontSize: '21px', fontWeight: 600, color: 'var(--md-text)', marginBottom: '10px', lineHeight: 1.25 }}>
                        Ready to book a real appointment?
                      </h3>
                      <p style={{ fontSize: '14px', fontFamily: 'var(--font-plus-jakarta)', color: 'var(--md-text-secondary)', lineHeight: 1.65, maxWidth: '340px', margin: '0 auto 22px' }}>
                        You&apos;ve had a great conversation with Dr. {firstName}. Take the next step and book a real appointment.
                      </p>
                      <Link href={`/doctor/${doctorId}`} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #F4736A, #F9A842)', color: '#ffffff', borderRadius: '50px', padding: '13px 32px', fontSize: '15px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 700, textDecoration: 'none', boxShadow: '0 5px 18px rgba(244,115,106,0.30)' }} className="hover:-translate-y-0.5 transition-transform">
                        View Dr. {firstName}&apos;s profile
                      </Link>
                    </div>
                  )}

                  <div ref={bottomRef} />
                </div>
              </div>

              {/* Voice error (chat mode) */}
              {voiceError && (
                <div style={{ margin: '0 24px 4px', padding: '10px 16px', borderRadius: '10px', backgroundColor: '#FFF0EF', border: '1.5px solid #F4736A', fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', color: '#c0392b', display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F4736A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                  <span><strong>Voice error:</strong> {voiceError}</span>
                </div>
              )}

              {/* Input bar */}
              {!limitReached && (
                <div style={{ padding: '14px 24px 20px', backgroundColor: 'var(--md-bg)', borderTop: '1px solid rgba(232,224,213,0.5)', flexShrink: 0 }}>
                  <div style={{ maxWidth: '580px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', padding: '10px 18px', borderRadius: '50px', border: '1.5px solid var(--md-border)', backgroundColor: 'var(--md-bg)', boxShadow: '0 2px 8px rgba(45,45,45,0.05)', transition: 'border-color 0.2s, box-shadow 0.2s' }}>
                        <textarea
                          ref={inputRef}
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={handleKeyDown}
                          placeholder={`Ask Dr. ${firstName} anything…`}
                          rows={1}
                          disabled={isLoading}
                          style={{ flex: 1, resize: 'none', border: 'none', outline: 'none', backgroundColor: 'transparent', fontFamily: 'var(--font-plus-jakarta)', fontSize: '15px', color: 'var(--md-text)', lineHeight: '1.5', maxHeight: '96px', overflowY: 'auto' }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={sendMessage}
                        disabled={isLoading || !input.trim()}
                        style={{ width: 44, height: 44, borderRadius: '50%', background: input.trim() ? 'linear-gradient(135deg, #F4736A, #F9A842)' : '#E8E0D5', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed', boxShadow: input.trim() ? '0 4px 14px rgba(244,115,106,0.30)' : 'none', transition: 'all 0.2s', flexShrink: 0, opacity: isLoading ? 0.65 : 1 }}
                        className={input.trim() && !isLoading ? 'hover:-translate-y-0.5' : ''}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={input.trim() ? 'white' : 'var(--md-text-secondary)'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                      </button>
                    </div>
                    <p style={{ fontSize: '11px', color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)', textAlign: 'center', marginTop: '8px' }}>
                      AI demo — not medical advice &middot; Enter to send
                    </p>
                  </div>
                </div>
              )}
            </motion.div>

            {/* ══════════════ VOICE PANEL ══════════════
                Always mounted. Individual elements fade in with stagger after avatar arrives.
                pointerEvents disabled when not in voice mode to prevent invisible clicks.
            */}
            <div
              style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column', overflow: 'hidden',
                pointerEvents: isVoiceMode ? 'auto' : 'none',
              }}
            >
              {/* Error banner */}
              {voiceError && isVoiceMode && (
                <div style={{ margin: '12px 24px 0', padding: '10px 16px', borderRadius: '10px', backgroundColor: '#FFF0EF', border: '1.5px solid #F4736A', fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', color: '#c0392b', display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F4736A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                  <span><strong>Voice error:</strong> {voiceError}</span>
                </div>
              )}

              {/* Center section — overlapping active UI + ended card */}
              <div
                style={{ flex: 1, position: 'relative' }}
                className="pt-16 md:pt-8"
              >

              {/* ACTIVE voice UI — fades out when session ends */}
              <motion.div
                initial={false}
                animate={{ opacity: voiceSessionEnded ? 0 : 1 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
                style={{
                  position: 'absolute', inset: 0,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  padding: '32px 24px 0',
                  pointerEvents: voiceSessionEnded ? 'none' : 'auto',
                }}
              >
                {/* 160×160 avatar container */}
                <div style={{ position: 'relative', width: 160, height: 160, flexShrink: 0, marginBottom: 28 }}>

                  {/*
                    Rings — fade in softly starting 200ms before avatar fully settles (t=1.0s).
                    Pulsing animation reacts to isSpeaking.
                  */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: isVoiceMode ? 1 : 0 }}
                    transition={voiceFadeIn(1.0)}
                    style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
                  >
                    {/* Outer glow */}
                    <motion.div
                      animate={{ scale: isSpeaking ? [1, 1.22, 1] : [1, 1.07, 1], opacity: isSpeaking ? [0.36, 0, 0.36] : [0.13, 0, 0.13] }}
                      transition={{ duration: isSpeaking ? 1.1 : 3.0, repeat: Infinity, ease: 'easeOut' }}
                      style={{ position: 'absolute', inset: -20, borderRadius: '50%', backgroundColor: color }}
                    />
                    {/* Inner border ring */}
                    <motion.div
                      animate={{ scale: isSpeaking ? [1, 1.09, 1, 1.06, 1] : [1, 1.03, 1], opacity: isSpeaking ? [0.75, 1, 0.75, 0.9, 0.75] : [0.28, 0.48, 0.28] }}
                      transition={{ duration: isSpeaking ? 1.0 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ position: 'absolute', inset: -10, borderRadius: '50%', border: `2.5px solid ${color}` }}
                    />
                  </motion.div>

                  {/*
                    Avatar via layoutId.
                    Conditionally rendered: when isVoiceMode is true this mounts and framer-motion
                    glides it from the sidebar snapshot position to here over 1.2s easeInOut.
                    When isVoiceMode becomes false this unmounts and the sidebar instance takes over,
                    gliding back over the same 1.2s.
                  */}
                  {isVoiceMode && (
                    <motion.div
                      layoutId="doctor-avatar"
                      style={{ position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', zIndex: 1 }}
                      transition={AVATAR_TRANSITION}
                    >
                      <AvatarContent photoSignedUrl={photoSignedUrl} doctorName={doctorName} specialty={specialty} />
                    </motion.div>
                  )}
                </div>

                {/* Name — fades in at t=1.2s (avatar just arrived) */}
                <motion.h2
                  initial={false}
                  animate={{ opacity: isVoiceMode ? 1 : 0 }}
                  transition={voiceFadeIn(1.2)}
                  style={{ fontFamily: 'var(--font-lora)', fontSize: '26px', fontWeight: 600, color: 'var(--md-text)', margin: 0, textAlign: 'center', lineHeight: 1.2 }}
                >
                  Dr. {doctorName}
                </motion.h2>

                {/* Specialty badge — t=1.35s */}
                <motion.span
                  initial={false}
                  animate={{ opacity: isVoiceMode ? 1 : 0 }}
                  transition={voiceFadeIn(1.35)}
                  style={{ display: 'inline-block', marginTop: '10px', padding: '4px 14px', borderRadius: '50px', backgroundColor: `${color}1e`, color, fontSize: '12px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600 }}
                >
                  {specialty}
                </motion.span>

                {/* Status text — t=1.5s, cross-fades between states while visible */}
                <motion.div
                  initial={false}
                  animate={{ opacity: isVoiceMode ? 1 : 0 }}
                  transition={voiceFadeIn(1.5)}
                  style={{ marginTop: '22px' }}
                >
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={voiceStatusText}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      style={{
                        fontSize: '15px', fontFamily: 'var(--font-plus-jakarta)', margin: 0,
                        color: voiceStatus === 'active' ? color : 'var(--md-text-secondary)',
                        fontWeight: voiceStatus === 'active' ? 600 : 400,
                        textAlign: 'center', display: 'flex', alignItems: 'center', gap: '8px',
                      }}
                    >
                      {isVoiceActive && (
                        <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', backgroundColor: color, flexShrink: 0, animation: 'pulse 1.5s infinite' }} />
                      )}
                      {voiceStatusText}
                    </motion.p>
                  </AnimatePresence>
                </motion.div>
              </motion.div>

              {/* ENDED — end state card fades in over the active UI */}
              <motion.div
                initial={false}
                animate={{ opacity: voiceSessionEnded ? 1 : 0 }}
                transition={{ duration: 0.5, ease: 'easeInOut', delay: voiceSessionEnded ? 0.4 : 0 }}
                style={{
                  position: 'absolute', inset: 0,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  padding: '32px 24px',
                  pointerEvents: voiceSessionEnded ? 'auto' : 'none',
                }}
              >
                <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '40px 36px', boxShadow: '0 8px 40px rgba(45,45,45,0.10)', border: '1.5px solid rgba(232,224,213,0.6)', textAlign: 'center', maxWidth: '380px', width: '100%' }}>
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: `${color}1e`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-lora)', fontSize: '22px', fontWeight: 600, color: 'var(--md-text)', marginBottom: '8px', lineHeight: 1.3 }}>
                    It looks like you stepped away.
                  </h3>
                  <p style={{ fontSize: '14px', fontFamily: 'var(--font-plus-jakarta)', color: 'var(--md-text-secondary)', lineHeight: 1.65, marginBottom: '28px' }}>
                    Your session has ended.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <button
                      onClick={handleResumeSession}
                      style={{ padding: '12px 28px', borderRadius: '50px', border: 'none', background: 'linear-gradient(135deg, #F4736A, #F9A842)', color: 'white', fontSize: '14px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(244,115,106,0.28)' }}
                    >
                      Resume conversation
                    </button>
                    <Link
                      href={`/doctor/${doctorId}`}
                      style={{ padding: '12px 28px', borderRadius: '50px', border: '1.5px solid #3DBDB5', color: '#3DBDB5', fontSize: '14px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600, textDecoration: 'none', display: 'block', textAlign: 'center' }}
                    >
                      Book an appointment
                    </Link>
                  </div>
                </div>
              </motion.div>

              </div>

              {/* Bottom controls — fades out when session ends */}
              {!limitReached && (
                <motion.div
                  initial={false}
                  animate={{ opacity: voiceSessionEnded ? 0 : 1 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 24px 36px', gap: '20px', flexShrink: 0, pointerEvents: voiceSessionEnded ? 'none' : 'auto' }}
                >

                  {/* "Or type a message" input — t=1.65s */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: isVoiceMode ? 1 : 0 }}
                    transition={voiceFadeIn(1.65)}
                    style={{ width: '100%', maxWidth: '420px' }}
                  >
                    <p style={{ fontSize: '11px', fontFamily: 'var(--font-plus-jakarta)', color: 'var(--md-text-secondary)', textAlign: 'center', marginBottom: '10px', letterSpacing: '0.03em', textTransform: 'uppercase', fontWeight: 600 }}>
                      Or type a message
                    </p>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', padding: '10px 18px', borderRadius: '50px', border: '1.5px solid var(--md-border)', backgroundColor: 'var(--md-bg)', boxShadow: '0 2px 8px rgba(45,45,45,0.05)' }}>
                        <textarea
                          ref={voiceInputRef}
                          value={voiceInput}
                          onChange={(e) => { setVoiceInput(e.target.value); resetInactivityTimer() }}
                          onKeyDown={handleVoiceKeyDown}
                          placeholder={`Message Dr. ${firstName}…`}
                          rows={1}
                          disabled={isLoading}
                          style={{ flex: 1, resize: 'none', border: 'none', outline: 'none', backgroundColor: 'transparent', fontFamily: 'var(--font-plus-jakarta)', fontSize: '15px', color: 'var(--md-text)', lineHeight: '1.5', maxHeight: '72px', overflowY: 'auto' }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={sendVoiceText}
                        disabled={isLoading || !voiceInput.trim()}
                        style={{ width: 44, height: 44, borderRadius: '50%', background: voiceInput.trim() ? 'linear-gradient(135deg, #F4736A, #F9A842)' : '#E8E0D5', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: voiceInput.trim() && !isLoading ? 'pointer' : 'not-allowed', boxShadow: voiceInput.trim() ? '0 4px 14px rgba(244,115,106,0.30)' : 'none', transition: 'all 0.2s', flexShrink: 0, opacity: isLoading ? 0.65 : 1 }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={voiceInput.trim() ? 'white' : 'var(--md-text-secondary)'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                      </button>
                    </div>
                  </motion.div>

                  {/* Microphone button — t=1.8s */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: isVoiceMode ? 1 : 0 }}
                    transition={voiceFadeIn(1.8)}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}
                  >
                    <motion.button
                      type="button"
                      onClick={handleMicClick}
                      disabled={voiceStatus === 'connecting'}
                      animate={isVoiceActive
                        ? { boxShadow: ['0 0 0 0px rgba(244,115,106,0)', '0 0 0 14px rgba(244,115,106,0.14)', '0 0 0 0px rgba(244,115,106,0)'] }
                        : { boxShadow: '0 6px 20px rgba(244,115,106,0.28)' }
                      }
                      transition={isVoiceActive ? { duration: 1.6, repeat: Infinity } : {}}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.96 }}
                      style={{
                        width: 64, height: 64, borderRadius: '50%', border: 'none',
                        background: isVoiceActive ? `linear-gradient(135deg, ${color}, ${color}cc)` : 'linear-gradient(135deg, #F4736A, #F9A842)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: voiceStatus === 'connecting' ? 'not-allowed' : 'pointer',
                        opacity: voiceStatus === 'connecting' ? 0.7 : 1, flexShrink: 0,
                      }}
                      title={isVoiceActive ? 'End voice session' : 'Start voice conversation'}
                    >
                      {isVoiceActive ? (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
                      ) : (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
                          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                          <line x1="12" y1="19" x2="12" y2="22" />
                        </svg>
                      )}
                    </motion.button>

                    <p style={{ fontSize: '11px', color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)', textAlign: 'center', margin: 0 }}>
                      AI demo — not medical advice
                    </p>
                  </motion.div>

                </motion.div>
              )}

              {/* Inactivity warning toast */}
              <AnimatePresence>
                {showWarningToast && isVoiceMode && (
                  <motion.div
                    key="inactivity-warning"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 16 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    style={{
                      position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
                      zIndex: 20, backgroundColor: 'white', borderRadius: '16px',
                      padding: '12px 18px', boxShadow: '0 4px 24px rgba(45,45,45,0.12)',
                      border: '1.5px solid rgba(232,224,213,0.6)',
                      display: 'flex', alignItems: 'center', gap: '14px', whiteSpace: 'nowrap',
                    }}
                  >
                    <span style={{ fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', color: 'var(--md-text-secondary)' }}>
                      Still there? Your session will end in 30 seconds.
                    </span>
                    <button
                      onClick={resetInactivityTimer}
                      style={{
                        padding: '6px 16px', borderRadius: '50px', border: 'none',
                        background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                        color: 'white', fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600,
                        cursor: 'pointer', flexShrink: 0,
                      }}
                    >
                      Keep going
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

          </div>
        </div>
      </div>
    </LayoutGroup>
  )
}
