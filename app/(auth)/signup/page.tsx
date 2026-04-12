'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import PageTransition from '@/components/medemo/PageTransition'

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
      options: {
        data: { full_name: fullName, role },
      },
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

    if (role === 'doctor') {
      router.push('/onboarding')
    } else {
      router.push('/browse')
    }
  }

  return (
    <PageTransition>
    <div
      className="relative flex min-h-screen items-center justify-center px-4 overflow-hidden"
      style={{ backgroundColor: '#FDFAF6' }}
    >
      {/* Background blobs */}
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
        style={{ background: 'radial-gradient(circle, rgba(244,115,106,0.10) 0%, transparent 70%)' }}
        animate={{ x: [0, 8, -6, 0], y: [0, -10, 12, 0], scale: [1, 1.03, 0.98, 1] }}
        transition={{ duration: 14, ease: 'easeInOut', repeat: Infinity, delay: 3 }}
      />

      {/* Form card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div
          className="w-full rounded-[20px] bg-white p-8"
          style={{ boxShadow: '0 8px 32px rgba(244, 115, 106, 0.12), 0 2px 8px rgba(0,0,0,0.06)' }}
        >
          {/* Heading */}
          <div className="mb-6">
            <h1
              className="text-2xl font-semibold tracking-tight"
              style={{ fontFamily: 'var(--font-lora)', color: '#2D2D2D' }}
            >
              Create your MeDemo account
            </h1>
            <p className="mt-1 text-sm" style={{ color: '#6B6B6B' }}>
              Choose your role to get started
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role toggle */}
            <div className="space-y-2">
              <label className="text-sm font-medium" style={{ color: '#2D2D2D' }}>
                I am a…
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['patient', 'doctor'] as Role[]).map((r) => {
                  const isSelected = role === r
                  const isPatient = r === 'patient'
                  return (
                    <motion.button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      whileTap={{ scale: 0.97 }}
                      className="rounded-[10px] border-2 px-4 py-3 text-sm font-medium capitalize"
                      style={{
                        transition: 'all 200ms ease',
                        backgroundColor: isSelected
                          ? isPatient ? '#F4736A' : '#3DBDB5'
                          : 'transparent',
                        borderColor: isSelected
                          ? isPatient ? '#F4736A' : '#3DBDB5'
                          : '#E8E0D5',
                        color: isSelected ? '#FFFFFF' : '#6B6B6B',
                        boxShadow: isSelected
                          ? isPatient
                            ? '0 4px 14px rgba(244,115,106,0.35)'
                            : '0 4px 14px rgba(61,189,181,0.35)'
                          : 'none',
                      }}
                    >
                      {r}
                    </motion.button>
                  )
                })}
              </div>
            </div>

            {/* Full name */}
            <div className="space-y-1.5">
              <label htmlFor="fullName" className="text-sm font-medium" style={{ color: '#2D2D2D' }}>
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
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium" style={{ color: '#2D2D2D' }}>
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
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium" style={{ color: '#2D2D2D' }}>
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

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm"
                style={{ color: '#F4736A' }}
              >
                {error}
              </motion.p>
            )}

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(244,115,106,0.40)' }}
              whileTap={{ scale: 0.98 }}
              className="w-full rounded-full py-3 text-sm font-semibold text-white disabled:opacity-60"
              style={{
                backgroundColor: '#F4736A',
                boxShadow: '0 4px 16px rgba(244,115,106,0.30)',
                transition: 'box-shadow 200ms ease',
              }}
            >
              {loading ? 'Creating account…' : 'Create account'}
            </motion.button>
          </form>

          <p className="mt-5 text-center text-sm" style={{ color: '#6B6B6B' }}>
            Already have an account?{' '}
            <Link href="/login" className="font-medium underline" style={{ color: '#F4736A' }}>
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
    </PageTransition>
  )
}
