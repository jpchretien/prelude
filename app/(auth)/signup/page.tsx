'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/prelude/Navbar'

type Role = 'doctor' | 'patient'

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<Role>('patient')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role } },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    if (!data.user) {
      setError('Sign-up failed. Please try again.')
      setLoading(false)
      return
    }

    router.push(role === 'doctor' ? '/onboarding' : '/browse')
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
        className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(244,115,106,0.18) 0%, transparent 70%)' }}
        animate={{ x: [0, 12, -8, 0], y: [0, -16, 8, 0], scale: [1, 1.04, 0.97, 1] }}
        transition={{ duration: 10, ease: 'easeInOut', repeat: Infinity }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-0 -right-24 h-80 w-80 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(61,189,181,0.15) 0%, transparent 70%)' }}
        animate={{ x: [0, -10, 6, 0], y: [0, 14, -10, 0], scale: [1, 0.96, 1.05, 1] }}
        transition={{ duration: 12, ease: 'easeInOut', repeat: Infinity, delay: 1.5 }}
      />
      <motion.div
        className="pointer-events-none absolute top-1/2 -right-16 h-56 w-56 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(167,139,202,0.12) 0%, transparent 70%)' }}
        animate={{ x: [0, 8, -6, 0], y: [0, -10, 12, 0], scale: [1, 1.03, 0.98, 1] }}
        transition={{ duration: 14, ease: 'easeInOut', repeat: Infinity, delay: 3 }}
      />

      {/* Centered form area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 16px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Card — fade-in slide-up */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          style={{ width: '100%', maxWidth: '440px' }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '36px 32px',
              boxShadow: '0 8px 32px rgba(244,115,106,0.12), 0 2px 8px rgba(0,0,0,0.05)',
            }}
          >
            {/* Heading */}
            <div style={{ marginBottom: '28px' }}>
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
                Create your account
              </h1>
              <p
                style={{
                  fontFamily: 'var(--font-plus-jakarta)',
                  fontSize: '14px',
                  color: '#6B6B6B',
                  lineHeight: 1.5,
                }}
              >
                Choose your role to get started
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* Patient / Doctor toggle */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-plus-jakarta)',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#2D2D2D',
                    marginBottom: '10px',
                    letterSpacing: '0.01em',
                  }}
                >
                  I am a…
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {(['patient', 'doctor'] as Role[]).map((r) => {
                    const isSelected = role === r
                    const isPatient = r === 'patient'
                    const activeColor = isPatient ? '#F4736A' : '#3DBDB5'
                    const activeShadow = isPatient
                      ? '0 4px 14px rgba(244,115,106,0.32)'
                      : '0 4px 14px rgba(61,189,181,0.32)'

                    return (
                      <motion.button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        whileTap={{ scale: 0.97 }}
                        style={{
                          padding: '12px 16px',
                          borderRadius: '12px',
                          border: `2px solid ${isSelected ? activeColor : '#E8E0D5'}`,
                          backgroundColor: isSelected ? activeColor : 'transparent',
                          color: isSelected ? '#ffffff' : '#6B6B6B',
                          fontSize: '14px',
                          fontFamily: 'var(--font-plus-jakarta)',
                          fontWeight: 600,
                          cursor: 'pointer',
                          textTransform: 'capitalize',
                          boxShadow: isSelected ? activeShadow : 'none',
                          transition: 'all 200ms ease',
                        }}
                      >
                        {r === 'patient' ? 'Patient' : 'Doctor'}
                      </motion.button>
                    )
                  })}
                </div>
              </div>

              {/* Full name */}
              <div>
                <label
                  htmlFor="fullName"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-plus-jakarta)',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#2D2D2D',
                    marginBottom: '7px',
                  }}
                >
                  Full name
                </label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Jane Smith"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="auth-input w-full"
                />
              </div>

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
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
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
                whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(244,115,106,0.42)' }}
                whileTap={{ scale: 0.98 }}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '50px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                  color: '#ffffff',
                  fontFamily: 'var(--font-plus-jakarta)',
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.65 : 1,
                  boxShadow: '0 4px 16px rgba(244,115,106,0.30)',
                  transition: 'box-shadow 200ms ease, opacity 200ms ease',
                }}
              >
                {loading ? 'Creating account…' : 'Create account'}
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
              Already have an account?{' '}
              <Link
                href="/login"
                style={{
                  fontWeight: 600,
                  color: '#F4736A',
                  textDecoration: 'none',
                }}
              >
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
