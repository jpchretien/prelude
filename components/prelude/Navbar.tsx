'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Logo from '@/components/Logo'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        width: '100%',
        backgroundColor: scrolled ? 'rgba(253, 250, 246, 0.7)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(12px)' : 'none',
        transition: 'background-color 200ms ease, backdrop-filter 200ms ease, -webkit-backdrop-filter 200ms ease',
      }}
    >
      <div className="mx-auto max-w-6xl flex items-center justify-between px-6 py-4">
        {/* Logo */}
        <Logo href="/" />

        {/* CTA */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            style={{
              color: 'var(--md-text-secondary)',
              fontSize: '14px',
              fontFamily: 'var(--font-plus-jakarta)',
              textDecoration: 'none',
            }}
            className="hidden md:block hover:opacity-70 transition-opacity"
          >
            Sign in
          </Link>
          <Link
            href="/browse"
            className="inline-flex items-center justify-center transition-all"
            style={{
              background: 'linear-gradient(135deg, #F4736A, #F9A842)',
              color: '#fff',
              borderRadius: '24px',
              padding: '8px 20px',
              fontSize: '14px',
              fontFamily: 'var(--font-plus-jakarta)',
              fontWeight: 600,
              textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(244,115,106,0.25)',
            }}
          >
            Find a Doctor
          </Link>
        </div>
      </div>
    </nav>
  )
}
