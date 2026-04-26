'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/prelude/Navbar'
import { Lock } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    router.push(profile?.role === 'doctor' ? '/onboarding' : '/browse')
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#FDFAF6',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <Navbar />

      {/* Animated background blobs */}
      <motion.div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(61,189,181,0.06) 0%, transparent 70%)' }}
        animate={{ x: [0, 10, -8, 0], y: [0, -14, 8, 0], scale: [1, 1.03, 0.97, 1] }}
        transition={{ duration: 11, ease: 'easeInOut', repeat: Infinity }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-20 -right-20 h-96 w-96 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(244,115,106,0.08) 0%, transparent 70%)' }}
        animate={{ x: [0, -12, 6, 0], y: [0, 12, -10, 0], scale: [1, 0.97, 1.04, 1] }}
        transition={{ duration: 13, ease: 'easeInOut', repeat: Infinity, delay: 2 }}
      />

      {/* Centered form area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '64px 16px 40px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Card — fade-in slide-up */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
          style={{ width: '100%', maxWidth: '440px' }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              boxShadow: '0 8px 40px rgba(244,115,106,0.12), 0 2px 8px rgba(0,0,0,0.04)',
            }}
          >

            <div style={{ padding: '36px 32px' }}>
            {/* Heading */}
            <div style={{ marginBottom: '28px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, rgba(61,189,181,0.12), rgba(61,189,181,0.06))',
                marginBottom: '16px',
              }}>
                <Lock size={20} style={{ color: '#3DBDB5' }} />
              </div>
              <h1
                style={{
                  fontFamily: 'var(--font-lora)',
                  fontSize: '26px',
                  fontWeight: 600,
                  color: '#2D2D2D',
                  marginBottom: '6px',
                  lineHeight: 1.25,
                }}
              >
                Welcome back
              </h1>
              <p
                style={{
                  fontFamily: 'var(--font-plus-jakarta)',
                  fontSize: '14px',
                  color: '#6B6B6B',
                  lineHeight: 1.5,
                }}
              >
                Sign in to your Prelude account
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-plus-jakarta)',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#2D2D2D',
                    marginBottom: '7px',
                  }}
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="auth-input w-full"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-plus-jakarta)',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#2D2D2D',
                    marginBottom: '7px',
                  }}
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="auth-input w-full"
                />
              </div>

              {/* Error */}
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    fontFamily: 'var(--font-plus-jakarta)',
                    fontSize: '13px',
                    color: '#F4736A',
                    lineHeight: 1.5,
                  }}
                >
                  {error}
                </motion.p>
              )}

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ y: -2, boxShadow: '0 8px 20px rgba(244,115,106,0.36)' }}
                whileTap={{ scale: 0.98 }}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '50px',
                  border: 'none',
                  background: '#F4736A',
                  color: '#ffffff',
                  fontFamily: 'var(--font-plus-jakarta)',
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.65 : 1,
                  boxShadow: '0 4px 14px rgba(244,115,106,0.28)',
                  transition: 'box-shadow 200ms ease, opacity 200ms ease',
                }}
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </motion.button>
            </form>

            {/* Footer link */}
            <p
              style={{
                marginTop: '22px',
                textAlign: 'center',
                fontFamily: 'var(--font-plus-jakarta)',
                fontSize: '14px',
                color: '#6B6B6B',
              }}
            >
              No account?{' '}
              <Link
                href="/signup"
                style={{
                  fontWeight: 600,
                  color: '#F4736A',
                  textDecoration: 'none',
                }}
              >
                Sign up
              </Link>
            </p>
            </div>{/* end inner padding */}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
