'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import PageTransition from '@/components/medemo/PageTransition'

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
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Fetch role from profiles table
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    if (profile?.role === 'doctor') {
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
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(61,189,181,0.16) 0%, transparent 70%)' }}
        animate={{ x: [0, 10, -8, 0], y: [0, -14, 8, 0], scale: [1, 1.03, 0.97, 1] }}
        transition={{ duration: 11, ease: 'easeInOut', repeat: Infinity }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-20 -right-20 h-96 w-96 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(244,115,106,0.14) 0%, transparent 70%)' }}
        animate={{ x: [0, -12, 6, 0], y: [0, 12, -10, 0], scale: [1, 0.97, 1.04, 1] }}
        transition={{ duration: 13, ease: 'easeInOut', repeat: Infinity, delay: 2 }}
      />
      <motion.div
        className="pointer-events-none absolute top-1/3 -left-10 h-52 w-52 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(244,115,106,0.09) 0%, transparent 70%)' }}
        animate={{ x: [0, 6, -4, 0], y: [0, -8, 10, 0], scale: [1, 1.02, 0.99, 1] }}
        transition={{ duration: 15, ease: 'easeInOut', repeat: Infinity, delay: 4 }}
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
          style={{ boxShadow: '0 8px 32px rgba(61, 189, 181, 0.12), 0 2px 8px rgba(0,0,0,0.06)' }}
        >
          {/* Heading */}
          <div className="mb-6">
            <h1
              className="text-2xl font-semibold tracking-tight"
              style={{ fontFamily: 'var(--font-lora)', color: '#2D2D2D' }}
            >
              Sign in to MeDemo
            </h1>
            <p className="mt-1 text-sm" style={{ color: '#6B6B6B' }}>
              Enter your credentials to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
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
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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
              {loading ? 'Signing in…' : 'Sign in'}
            </motion.button>
          </form>

          <p className="mt-5 text-center text-sm" style={{ color: '#6B6B6B' }}>
            No account?{' '}
            <Link href="/signup" className="font-medium underline" style={{ color: '#F4736A' }}>
              Sign up
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
    </PageTransition>
  )
}
