'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Vapi from '@vapi-ai/web'

type CallStatus = 'idle' | 'connecting' | 'active' | 'ending' | 'error'

interface UseVapiSessionReturn {
  status: CallStatus
  isSpeaking: boolean
  error: string | null
  startCall: (assistantId: string) => Promise<void>
  stopCall: () => void
  say: (text: string) => void
}

export function useVapiSession(): UseVapiSessionReturn {
  const vapiRef = useRef<Vapi | null>(null)
  const [status, setStatus] = useState<CallStatus>('idle')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Initialize Vapi SDK once
  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY
    console.log('[useVapiSession] NEXT_PUBLIC_VAPI_PUBLIC_KEY:', publicKey ? `${publicKey.slice(0, 8)}…` : 'MISSING')

    if (!publicKey) {
      console.error('[useVapiSession] NEXT_PUBLIC_VAPI_PUBLIC_KEY is not set — voice will not work')
      setError('Voice configuration is missing. Please contact support.')
      return
    }

    const vapi = new Vapi(publicKey)
    vapiRef.current = vapi

    vapi.on('call-start', () => {
      console.log('[useVapiSession] call-start')
      setStatus('active')
      setError(null)
    })

    vapi.on('call-end', () => {
      console.log('[useVapiSession] call-end')
      setStatus('idle')
      setIsSpeaking(false)
    })

    vapi.on('speech-start', () => {
      console.log('[useVapiSession] speech-start')
      setIsSpeaking(true)
    })

    vapi.on('speech-end', () => {
      console.log('[useVapiSession] speech-end')
      setIsSpeaking(false)
    })

    vapi.on('error', (err: unknown) => {
      const message = err instanceof Error ? err.message : String(err)
      console.error('[useVapiSession] error:', message)
      setError(message)
      setStatus('error')
    })

    return () => {
      vapi.stop()
      vapiRef.current = null
    }
  }, [])

  const startCall = useCallback(async (assistantId: string) => {
    console.log('[useVapiSession] startCall called with assistantId:', assistantId)

    if (!vapiRef.current) {
      const msg = 'Vapi SDK not initialized — check NEXT_PUBLIC_VAPI_PUBLIC_KEY'
      console.error('[useVapiSession]', msg)
      setError(msg)
      setStatus('error')
      return
    }

    if (!assistantId) {
      const msg = 'No assistant ID provided — voice not configured for this doctor'
      console.error('[useVapiSession]', msg)
      setError(msg)
      setStatus('error')
      return
    }

    try {
      setStatus('connecting')
      setError(null)
      console.log('[useVapiSession] calling vapi.start() with assistantId:', assistantId)
      await vapiRef.current.start(assistantId)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      console.error('[useVapiSession] vapi.start() threw:', message)
      setError(message)
      setStatus('error')
    }
  }, [])

  const stopCall = useCallback(() => {
    console.log('[useVapiSession] stopCall called')
    vapiRef.current?.stop()
    setStatus('idle')
    setIsSpeaking(false)
  }, [])

  const say = useCallback((text: string) => {
    console.log('[useVapiSession] say() called, length:', text.length)
    vapiRef.current?.say(text)
  }, [])

  return { status, isSpeaking, error, startCall, stopCall, say }
}
