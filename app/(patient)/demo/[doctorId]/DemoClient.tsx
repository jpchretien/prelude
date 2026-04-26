'use client'

import { useState, useRef, useEffect, useCallback, useMemo, memo, useReducer } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import DoctorAvatar from '@/components/prelude/DoctorAvatar'
import LoadingScreen from '@/components/prelude/LoadingScreen'
import Logo from '@/components/Logo'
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

// Memoized: only re-renders when photoUrl changes. Manages error state locally
// so a load failure never bubbles up to the parent and causes a re-render loop.
const AvatarImg = memo(function AvatarImg({
  photoUrl,
  doctorName,
  specialty,
}: {
  photoUrl: string | null
  doctorName: string
  specialty: string
}) {
  const [failed, setFailed] = useState(false)
  // failedRef prevents the onError → setState → re-render → onError loop
  const failedRef = useRef(false)

  if (photoUrl && !failed) {
    return (
      <img
        src={photoUrl}
        alt={`Dr. ${doctorName}`}
        onError={() => {
          if (!failedRef.current) {
            failedRef.current = true
            setFailed(true)
          }
        }}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    )
  }
  return <DoctorAvatar specialty={specialty} fill />
})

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
  dark = false,
}: {
  isVoiceMode: boolean
  onChat: () => void
  onVoice: () => void
  color: string
  dark?: boolean
}) {
  return (
    <>
      <button
        onClick={onChat}
        style={{
          padding: '6px 18px', borderRadius: '50px', border: 'none',
          backgroundColor: !isVoiceMode ? (dark ? 'rgba(255,255,255,0.25)' : '#ffffff') : 'transparent',
          boxShadow: !isVoiceMode && !dark ? '0 1px 6px rgba(45,45,45,0.10)' : 'none',
          color: !isVoiceMode ? (dark ? 'white' : 'var(--md-text)') : (dark ? 'rgba(255,255,255,0.5)' : 'var(--md-text-secondary)'),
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
          backgroundColor: isVoiceMode ? (dark ? 'rgba(255,255,255,0.25)' : '#ffffff') : 'transparent',
          boxShadow: isVoiceMode && !dark ? `0 1px 6px ${color}30` : 'none',
          color: isVoiceMode ? (dark ? 'white' : color) : (dark ? 'rgba(255,255,255,0.5)' : 'var(--md-text-secondary)'),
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
    </>
  )
}

export default function DemoClient({
  doctorId,
  doctorName,
  specialty,
  voiceCloningStatus,
  vapiAssistantId,
  photoSignedUrl,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [inputFocused, setInputFocused] = useState(false)
  const [voiceInput, setVoiceInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isInitializing, setIsInitializing] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [messagesRemaining, setMessagesRemaining] = useState(MAX_MESSAGES)
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [limitReached, setLimitReached] = useState(false)
  const [isVoiceMode, setIsVoiceMode] = useState(false)
  const [isExitingVoice, setIsExitingVoice] = useState(false)
  // chatVisible gates the chat panel and info bar details. Starts true (chat is the
  // initial mode). Set false when entering voice, set true again via onLayoutAnimationComplete
  // after the avatar glides back to the info bar position.
  const [chatVisible, setChatVisible] = useState(true)
  const [voiceSessionEnded, setVoiceSessionEnded] = useState(false)
  const [showWarningToast, setShowWarningToast] = useState(false)
  const [avatarLanded, setAvatarLanded] = useState(false)

  // photoUrlRef holds the active signed URL. Initialized from the server prop so the
  // first render has a value immediately. Replaced on mount with a 3600s URL via API.
  // Never stored in state — state changes must not cause the URL to be lost or reset.
  const photoUrlRef = useRef<string | null>(photoSignedUrl)
  // forcePhotoUpdate triggers exactly one re-render after the long-lived URL is fetched,
  // so AvatarImg receives the updated ref value via its photoUrl prop.
  const [, forcePhotoUpdate] = useReducer((x: number) => x + 1, 0)

  const exitVoiceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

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
    console.log('[DemoClient] mode switch → chat, photoUrl:', photoUrlRef.current)
    if (isVoiceActive) stopCall()
    clearVoiceTimers()
    setVoiceSessionEnded(false)
    setAvatarLanded(false)
    // Phase 1 (0–400ms): fade out all voice UI except the avatar.
    // isExitingVoice stays true through the background fade so content
    // never flashes back to opacity:1 while the overlay is still visible.
    setIsExitingVoice(true)
    if (exitVoiceTimerRef.current) clearTimeout(exitVoiceTimerRef.current)
    exitVoiceTimerRef.current = setTimeout(() => {
      // Phase 2 (400ms+): flip mode — voice bg fades 600ms, avatar glides 1200ms.
      setIsVoiceMode(false)
    }, 400)
  }, [isVoiceActive, stopCall, clearVoiceTimers])

  const handleSwitchToVoice = useCallback(() => {
    console.log('[DemoClient] mode switch → voice, photoUrl:', photoUrlRef.current)
    if (exitVoiceTimerRef.current) { clearTimeout(exitVoiceTimerRef.current); exitVoiceTimerRef.current = null }
    setChatVisible(false)
    setAvatarLanded(false)
    setIsExitingVoice(false)
    setIsVoiceMode(true)
  }, [])

  const handleResumeSession = useCallback(() => {
    setVoiceSessionEnded(false)
    resetInactivityTimer()
    startCall(vapiAssistantId ?? '')
  }, [resetInactivityTimer, startCall, vapiAssistantId])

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

  // Fetch a 3600s signed URL on mount and store in ref. The initial value from the
  // server prop lasts 60s, so this refresh ensures the photo never expires mid-session.
  useEffect(() => {
    console.log('[DemoClient] photoUrl at mount (server prop):', photoUrlRef.current)
    fetch(`/api/photo-url?doctorId=${doctorId}`)
      .then((r) => r.json())
      .then(({ url }: { url: string | null }) => {
        console.log('[DemoClient] photoUrl fetched (3600s):', url)
        photoUrlRef.current = url
        forcePhotoUpdate()
      })
      .catch(() => {
        console.log('[DemoClient] photoUrl fetch failed, keeping prop value:', photoUrlRef.current)
        forcePhotoUpdate()
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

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

  useEffect(() => {
    if (isVoiceMode && isVoiceActive) {
      resetInactivityTimer()
    } else {
      clearVoiceTimers()
      if (!isVoiceMode) setVoiceSessionEnded(false)
    }
    return clearVoiceTimers
  }, [isVoiceMode, isVoiceActive, resetInactivityTimer, clearVoiceTimers])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isVoiceMode && isVoiceActive) resetInactivityTimer()
  }, [isSpeaking])

  if (isInitializing) return <LoadingScreen />

  const firstAssistantIdx = messages.findIndex((m) => m.role === 'assistant')
  // True while the avatar is gliding from voice-center back to the info bar.
  // During this window: main column overflow must be visible (so the transform
  // isn't clipped) and the info bar section must sit above the fading overlay.
  const avatarGlidingToChat = !isVoiceMode && !chatVisible

  return (
    <LayoutGroup>

      {/* ── NAVBAR — fixed above all voice layers; ghosts to 40% opacity in voice mode ── */}
      <div
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
          backgroundColor: isVoiceMode ? 'transparent' : 'var(--md-bg)',
          transition: 'background-color 0.4s',
        }}
      >
        <motion.div
          animate={{ opacity: isVoiceMode ? 0.4 : 1 }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-6xl flex items-center justify-between px-6 py-4"
        >
          <Logo href="/" />
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              style={{ color: 'var(--md-text-secondary)', fontSize: '14px', fontFamily: 'var(--font-plus-jakarta)', textDecoration: 'none' }}
              className="hidden md:block hover:opacity-70 transition-opacity"
            >
              Sign in
            </Link>
            <Link
              href="/browse"
              className="inline-flex items-center justify-center transition-all"
              style={{ background: 'linear-gradient(135deg, #F4736A, #F9A842)', color: '#fff', borderRadius: '24px', padding: '8px 20px', fontSize: '14px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600, textDecoration: 'none', boxShadow: '0 4px 16px rgba(244,115,106,0.25)' }}
            >
              Find a Doctor
            </Link>
          </div>
        </motion.div>
      </div>

      {/* ── AMBIENT BLOBS — fixed behind all content, only visible in chat mode ── */}
      <motion.div
        animate={{ y: [0, -28, 0], x: [0, 18, 0] }}
        transition={{ duration: 14, ease: 'easeInOut', repeat: Infinity }}
        style={{ position: 'fixed', bottom: '-160px', left: '-130px', width: 620, height: 620, borderRadius: '50%', backgroundColor: '#F4736A', opacity: 0.05, zIndex: 0, pointerEvents: 'none' }}
      />
      <motion.div
        animate={{ y: [0, 22, 0], x: [0, -22, 0] }}
        transition={{ duration: 14, ease: 'easeInOut', repeat: Infinity, delay: 3 }}
        style={{ position: 'fixed', top: '-130px', right: '-160px', width: 540, height: 540, borderRadius: '50%', backgroundColor: '#3DBDB5', opacity: 0.04, zIndex: 0, pointerEvents: 'none' }}
      />

      {/* ── MAIN COLUMN (chat UI) ─────────────────────────────── */}
      {/* overflow switches to visible while avatar is gliding back so the
          Framer Motion transform is not clipped to the column's bounds. */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: avatarGlidingToChat ? 'visible' : 'hidden', backgroundColor: 'transparent' }}>
        {/* Spacer matching the fixed navbar height so content starts below it */}
        <div style={{ height: '68px', flexShrink: 0 }} />

        {/* ── DOCTOR INFO BAR ────────────────────────────────────
            Always rendered when !isVoiceMode so layoutId has a landing target.
            During the avatar glide (avatarGlidingToChat) the section sits at
            zIndex 60 — above the fading voice background — so the avatar is
            visible as it descends. The card is transparent until chatVisible. */}
        {!isVoiceMode && (
          <div
            className="px-4 sm:px-6"
            style={{ paddingTop: '24px', flexShrink: 0, position: 'relative', zIndex: avatarGlidingToChat ? 60 : 'auto' }}
          >
            <div
              style={{
                maxWidth: '672px', margin: '0 auto',
                backgroundColor: chatVisible ? '#ffffff' : 'transparent',
                borderRadius: '20px',
                boxShadow: chatVisible ? '0 2px 20px rgba(45,45,45,0.08)' : 'none',
                borderLeft: chatVisible ? '3px solid #F4736A' : '3px solid transparent',
                padding: '14px 20px',
                display: 'flex', alignItems: 'center', gap: '12px',
                transition: 'background-color 0.35s, box-shadow 0.35s, border-color 0.35s',
              }}
            >
              {/* Avatar slot — overflow:visible during glide so the scaled-up
                  transform is not clipped to the 48×48 box. The motion.div
                  itself carries borderRadius + overflow:hidden for circular crop. */}
              <div style={{ width: 48, height: 48, borderRadius: '50%', overflow: avatarGlidingToChat ? 'visible' : 'hidden', flexShrink: 0, position: 'relative' }}>
                <motion.div
                  layoutId="doctor-avatar"
                  style={{ position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden' }}
                  transition={{ type: 'tween', duration: 1.2, ease: 'easeInOut' }}
                  onLayoutAnimationComplete={() => { if (!isVoiceMode) setChatVisible(true) }}
                >
                  <AvatarImg photoUrl={photoUrlRef.current} doctorName={doctorName} specialty={specialty} />
                </motion.div>
              </div>

              {/* Info — invisible until avatar has landed */}
              <motion.div
                style={{ flex: 1, minWidth: 0 }}
                animate={{ opacity: chatVisible ? 1 : 0 }}
                transition={{ duration: 0.35 }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600, fontSize: '15px', color: 'var(--md-text)', whiteSpace: 'nowrap' }}>
                      Dr. {doctorName}
                    </span>
                    <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '50px', backgroundColor: `${color}1e`, color, fontSize: '11px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {specialty}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                    <Link href={`/doctor/${doctorId}`} style={{ fontSize: '12px', color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)', textDecoration: 'none' }} className="hover:opacity-70 transition-opacity">
                      View full profile
                    </Link>
                    <span style={{ color: 'var(--md-border)', fontSize: '12px' }}>·</span>
                    <span style={{ fontSize: '12px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 500, color: messagesRemaining <= 5 ? '#F4736A' : 'var(--md-text-secondary)', transition: 'color 0.3s' }}>
                      {messagesRemaining} msg{messagesRemaining === 1 ? '' : 's'} left
                    </span>
                  </div>
                </div>
              </motion.div>
              {/* Chat-mode toggle — layoutId glides it to/from the voice position above the avatar */}
              {voiceEnabled && (
                <motion.div
                  layoutId="mode-toggle"
                  style={{ display: 'flex', alignItems: 'center', borderRadius: '50px', padding: '3px', gap: '2px', flexShrink: 0 }}
                  animate={{ backgroundColor: 'rgba(232,224,213,0.35)', backdropFilter: 'blur(0px)' }}
                  transition={{
                    layout: { type: 'tween', duration: 1.2, ease: 'easeInOut' },
                    default: { duration: 0.4 },
                  }}
                >
                  <ModeToggle isVoiceMode={false} onChat={handleSwitchToChat} onVoice={handleSwitchToVoice} color={color} />
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* ── CHAT PANEL — only mounted after avatar has landed ── */}
        <AnimatePresence>
          {!isVoiceMode && chatVisible && (
            <motion.div
              key="chat-panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingTop: '20px', paddingBottom: '12px' }} className="px-4 sm:px-6">
                <div style={{ maxWidth: '672px', margin: '0 auto' }}>
                  {messages.map((msg, i) => {
                    if (msg.role === 'user') {
                      return (
                        <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
                          <div style={{ maxWidth: '78%', padding: '11px 16px', background: 'linear-gradient(135deg, #F4736A, #F9A842)', color: '#ffffff', borderRadius: '18px 18px 4px 18px', boxShadow: '0 4px 16px rgba(244,115,106,0.20)', fontSize: '15px', fontFamily: 'var(--font-plus-jakarta)', lineHeight: 1.55 }}>
                            {msg.content}
                          </div>
                        </motion.div>
                      )
                    }
                    const isFirst = i === firstAssistantIdx
                    return (
                      <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} style={{ marginBottom: '12px' }}>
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
                      </motion.div>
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

              {voiceError && (
                <div className="px-4 sm:px-6" style={{ paddingBottom: '4px', flexShrink: 0 }}>
                  <div style={{ maxWidth: '672px', margin: '0 auto', padding: '10px 16px', borderRadius: '10px', backgroundColor: '#FFF0EF', border: '1.5px solid #F4736A', fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', color: '#c0392b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F4736A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    <span><strong>Voice error:</strong> {voiceError}</span>
                  </div>
                </div>
              )}

              {!limitReached && (
                <div className="px-4 sm:px-6" style={{ paddingTop: '14px', paddingBottom: '20px', backgroundColor: 'transparent', flexShrink: 0 }}>
                  <div style={{ maxWidth: '672px', margin: '0 auto' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', padding: '10px 52px 10px 18px', borderRadius: '50px', border: '1.5px solid var(--md-border)', backgroundColor: 'var(--md-bg)', boxShadow: inputFocused ? '0 0 0 2px rgba(244,115,106,0.3)' : '0 2px 8px rgba(45,45,45,0.05)', transition: 'border-color 0.2s, box-shadow 0.2s' }}>
                      <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} onFocus={() => setInputFocused(true)} onBlur={() => setInputFocused(false)} placeholder={`Ask Dr. ${firstName} anything…`} rows={1} disabled={isLoading} style={{ flex: 1, width: '100%', resize: 'none', border: 'none', outline: 'none', backgroundColor: 'transparent', fontFamily: 'var(--font-plus-jakarta)', fontSize: '15px', color: 'var(--md-text)', lineHeight: '1.5', maxHeight: '96px', overflowY: 'auto' }} />
                      <button type="button" onClick={sendMessage} disabled={isLoading || !input.trim()} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', width: 36, height: 36, borderRadius: '50%', background: input.trim() ? 'linear-gradient(135deg, #F4736A, #F9A842)' : '#E8E0D5', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed', boxShadow: input.trim() ? '0 4px 14px rgba(244,115,106,0.30)' : 'none', transition: 'all 0.2s', flexShrink: 0, opacity: isLoading ? 0.65 : 1 }} className={input.trim() && !isLoading ? 'hover:-translate-y-0.5' : ''}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={input.trim() ? 'white' : 'var(--md-text-secondary)'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                      </button>
                    </div>
                    <p style={{ fontSize: '11px', color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)', textAlign: 'center', marginTop: '8px' }}>
                      AI demo — not medical advice &middot; Enter to send
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── VOICE BACKGROUND (exits over 600ms — spec requirement) ──────
          Separate from the content layer so it can have an independent
          exit duration. isExitingVoice keeps content at opacity:0 while
          this layer fades, preventing any flash. */}
      <AnimatePresence>
        {isVoiceMode && (
          <motion.div
            key="voice-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            style={{ position: 'fixed', inset: 0, zIndex: 100, overflow: 'hidden', pointerEvents: 'none' }}
          >
            <div className="voice-blob" style={{ width: 600, height: 600, top: '-150px', left: '-150px', backgroundColor: '#F4736A', opacity: 0.55, '--blob-duration': '16s' } as React.CSSProperties} />
            <div className="voice-blob" style={{ width: 700, height: 700, bottom: '-200px', right: '-150px', backgroundColor: '#3DBDB5', opacity: 0.45, '--blob-duration': '20s', '--blob-delay': '-7s' } as React.CSSProperties} />
            <div className="voice-blob" style={{ width: 450, height: 450, top: '30%', left: '35%', backgroundColor: '#A78BCA', opacity: 0.45, '--blob-duration': '25s', '--blob-delay': '-12s' } as React.CSSProperties} />
            <div className="voice-blob" style={{ width: 400, height: 400, bottom: '10%', left: '5%', backgroundColor: '#F9A842', opacity: 0.40, '--blob-duration': '18s', '--blob-delay': '-4s' } as React.CSSProperties} />
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(15,10,30,0.42)' }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── VOICE CONTENT (exits over 400ms during isExitingVoice phase) ──
          Conditioned on !isExitingVoice so AnimatePresence triggers its
          400ms exit the moment the user taps "Chat", before isVoiceMode flips. */}
      <AnimatePresence>
        {isVoiceMode && !isExitingVoice && (
          <motion.div
            key="voice-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{ position: 'fixed', inset: 0, zIndex: 101, overflow: 'hidden' }}
          >
            {/* Message counter — positioned below fixed navbar */}
            <div style={{ position: 'absolute', top: '76px', right: '24px', zIndex: 10, display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontFamily: 'var(--font-plus-jakarta)', fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {messagesRemaining} left
            </div>

            {/* Avatar ring — starts hidden and scaled-down; only fades in after
                the avatar's layoutId animation completes (avatarLanded = true). */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: avatarLanded ? 1 : 0, scale: avatarLanded ? 1 : 0 }}
              transition={{ duration: 0.4 }}
              style={{ position: 'absolute', top: 'calc(50% - 250px)', left: 'calc(50% - 100px)', width: 200, height: 200, pointerEvents: 'none', zIndex: 2 }}
            >
              <div style={{ position: 'absolute', inset: -14, borderRadius: '50%', border: `3px solid ${color}`, opacity: 0.4 }} />
              <div style={{ position: 'absolute', inset: -14, borderRadius: '50%', border: `3px solid ${color}`, animation: 'avatar-ring-pulse 1.4s ease-in-out infinite', animationPlayState: isSpeaking ? 'running' : 'paused', opacity: isSpeaking ? 1 : 0, transition: 'opacity 300ms ease' }} />
            </motion.div>

            {/* Name / specialty / status / input / mic */}
            <motion.div
              animate={{ opacity: voiceSessionEnded ? 0 : 1 }}
              transition={{ duration: 0.4 }}
              style={{ position: 'absolute', top: 'calc(50% + 4px)', left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 24px', zIndex: 5, pointerEvents: voiceSessionEnded ? 'none' : 'auto' }}
            >
              <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 1.7 }} style={{ fontFamily: 'var(--font-lora)', fontSize: 32, fontWeight: 600, color: 'white', margin: 0, textAlign: 'center', lineHeight: 1.2 }}>
                Dr. {doctorName}
              </motion.h2>
              <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 1.85 }} style={{ display: 'inline-block', marginTop: 12, padding: '4px 16px', borderRadius: '50px', backgroundColor: `${color}40`, color: 'white', fontSize: 12, fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600, border: `1px solid ${color}70` }}>
                {specialty}
              </motion.span>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 2.0 }} style={{ marginTop: 18 }}>
                <AnimatePresence mode="wait">
                  <motion.p key={voiceStatusText} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.22 }} style={{ fontSize: 14, fontFamily: 'var(--font-plus-jakarta)', color: 'rgba(255,255,255,0.8)', margin: 0, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: voiceStatus === 'active' ? 600 : 400 }}>
                    {isVoiceActive && <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', backgroundColor: 'white', flexShrink: 0, animation: 'pulse 1.5s infinite' }} />}
                    {voiceStatusText}
                  </motion.p>
                </AnimatePresence>
              </motion.div>

              {!limitReached && (
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 2.15 }} style={{ marginTop: 28, width: '100%', maxWidth: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
                  <div style={{ width: '100%' }}>
                    <p style={{ fontSize: 11, fontFamily: 'var(--font-plus-jakarta)', color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginBottom: 10, textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.03em' }}>Or type a message</p>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', padding: '10px 52px 10px 18px', borderRadius: '50px', border: '1.5px solid rgba(255,255,255,0.25)', backgroundColor: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)' }}>
                      <textarea ref={voiceInputRef} value={voiceInput} onChange={(e) => { setVoiceInput(e.target.value); resetInactivityTimer() }} onKeyDown={handleVoiceKeyDown} placeholder={`Message Dr. ${firstName}…`} rows={1} disabled={isLoading} style={{ flex: 1, width: '100%', resize: 'none', border: 'none', outline: 'none', backgroundColor: 'transparent', fontFamily: 'var(--font-plus-jakarta)', fontSize: 15, color: 'white', lineHeight: '1.5', maxHeight: '72px', overflowY: 'auto' }} />
                      <button type="button" onClick={sendVoiceText} disabled={isLoading || !voiceInput.trim()} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', width: 36, height: 36, borderRadius: '50%', background: voiceInput.trim() ? 'linear-gradient(135deg, #F4736A, #F9A842)' : 'rgba(255,255,255,0.18)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: voiceInput.trim() && !isLoading ? 'pointer' : 'not-allowed', transition: 'all 0.2s', flexShrink: 0, opacity: isLoading ? 0.65 : 1 }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={voiceInput.trim() ? 'white' : 'rgba(255,255,255,0.5)'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    <motion.button type="button" onClick={handleMicClick} disabled={voiceStatus === 'connecting'} animate={isVoiceActive ? { boxShadow: ['0 0 0 0px rgba(244,115,106,0)', '0 0 0 14px rgba(244,115,106,0.2)', '0 0 0 0px rgba(244,115,106,0)'] } : { boxShadow: '0 6px 20px rgba(244,115,106,0.35)' }} transition={isVoiceActive ? { duration: 1.6, repeat: Infinity } : {}} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} style={{ width: 64, height: 64, borderRadius: '50%', border: 'none', background: isVoiceActive ? `linear-gradient(135deg, ${color}, ${color}cc)` : 'linear-gradient(135deg, #F4736A, #F9A842)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: voiceStatus === 'connecting' ? 'not-allowed' : 'pointer', opacity: voiceStatus === 'connecting' ? 0.7 : 1, flexShrink: 0 }}>
                      {isVoiceActive
                        ? <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
                        : <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" /></svg>}
                    </motion.button>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-plus-jakarta)', textAlign: 'center', margin: 0 }}>AI demo — not medical advice</p>
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* Ended state card */}
            <AnimatePresence>
              {voiceSessionEnded && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, delay: 0.4 }} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 24px', zIndex: 6 }}>
                  <div style={{ backgroundColor: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(24px)', borderRadius: '24px', padding: '40px 36px', border: '1.5px solid rgba(255,255,255,0.2)', textAlign: 'center', maxWidth: '380px', width: '100%' }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: `${color}40`, border: `1.5px solid ${color}70`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-lora)', fontSize: '22px', fontWeight: 600, color: 'white', marginBottom: '8px', lineHeight: 1.3 }}>It looks like you stepped away.</h3>
                    <p style={{ fontSize: '14px', fontFamily: 'var(--font-plus-jakarta)', color: 'rgba(255,255,255,0.7)', lineHeight: 1.65, marginBottom: '28px' }}>Your session has ended.</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <button onClick={handleResumeSession} style={{ padding: '12px 28px', borderRadius: '50px', border: 'none', background: 'linear-gradient(135deg, #F4736A, #F9A842)', color: 'white', fontSize: '14px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(244,115,106,0.35)' }}>Resume conversation</button>
                      <Link href={`/doctor/${doctorId}`} style={{ padding: '12px 28px', borderRadius: '50px', border: '1.5px solid rgba(255,255,255,0.35)', color: 'rgba(255,255,255,0.85)', fontSize: '14px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600, textDecoration: 'none', display: 'block', textAlign: 'center' }}>Book an appointment</Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Inactivity warning toast */}
            <AnimatePresence>
              {showWarningToast && (
                <motion.div key="inactivity-warning" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.3, ease: 'easeOut' }} style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 20, backgroundColor: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(16px)', borderRadius: '16px', padding: '12px 18px', border: '1.5px solid rgba(255,255,255,0.22)', display: 'flex', alignItems: 'center', gap: '14px', whiteSpace: 'nowrap' }}>
                  <span style={{ fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', color: 'rgba(255,255,255,0.85)' }}>Still there? Your session will end in 30 seconds.</span>
                  <button onClick={resetInactivityTimer} style={{ padding: '6px 16px', borderRadius: '50px', border: 'none', background: 'linear-gradient(135deg, #F4736A, #F9A842)', color: 'white', fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>Keep going</button>
                </motion.div>
              )}
            </AnimatePresence>

            {voiceError && (
              <div style={{ position: 'absolute', top: 64, left: 24, right: 24, zIndex: 10, padding: '10px 16px', borderRadius: '10px', backgroundColor: 'rgba(244,115,106,0.18)', backdropFilter: 'blur(8px)', border: '1.5px solid rgba(244,115,106,0.5)', fontSize: '13px', fontFamily: 'var(--font-plus-jakarta)', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                <span><strong>Voice error:</strong> {voiceError}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── VOICE CENTER AVATAR — only ONE layoutId element in DOM at a time ──
          This mounts when isVoiceMode=true and unmounts when isVoiceMode=false.
          Framer Motion captures its position on unmount, then animates the chat
          avatar (which mounts simultaneously) from that captured position to its
          natural 48px slot position over 1.2s. zIndex 200 keeps it above the
          fading background layer during the glide back. */}
      {isVoiceMode && (
        <motion.div
          layoutId="doctor-avatar"
          style={{ position: 'fixed', top: 'calc(50% - 250px)', left: 'calc(50% - 100px)', width: 200, height: 200, borderRadius: '50%', overflow: 'hidden', zIndex: 300 }}
          transition={{ type: 'tween', duration: 1.2, ease: 'easeInOut', delay: avatarLanded ? 0 : 0.5 }}
          onLayoutAnimationComplete={() => { if (isVoiceMode) setAvatarLanded(true) }}
        >
          <AvatarImg photoUrl={photoUrlRef.current} doctorName={doctorName} specialty={specialty} />
        </motion.div>
      )}

      {/* ── VOICE POSITION TOGGLE — travels with the avatar ─────────────────
          Same pattern as the voice center avatar: renders when isVoiceMode,
          sits just above the avatar, and shares layoutId="mode-toggle" with the
          chat-mode toggle so framer-motion coordinates their shared transition. */}
      {isVoiceMode && voiceEnabled && (
        <div style={{ position: 'fixed', top: 'calc(50% - 330px)', left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 300, pointerEvents: 'none' }}>
          <motion.div
            layoutId="mode-toggle"
            style={{ display: 'flex', alignItems: 'center', borderRadius: '50px', padding: '3px', gap: '2px', pointerEvents: isExitingVoice ? 'none' : 'auto' }}
            animate={{ backgroundColor: 'rgba(255,255,255,0.20)', backdropFilter: 'blur(8px)' }}
            transition={{
              layout: { type: 'tween', duration: 1.2, ease: 'easeInOut', delay: avatarLanded ? 0 : 0.5 },
              default: { duration: 0.4 },
            }}
          >
            <ModeToggle isVoiceMode={true} onChat={handleSwitchToChat} onVoice={handleSwitchToVoice} color={color} dark />
          </motion.div>
        </div>
      )}

    </LayoutGroup>
  )
}
