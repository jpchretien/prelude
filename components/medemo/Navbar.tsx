import Link from 'next/link'

export default function Navbar() {
  return (
    <nav
      style={{
        backgroundColor: 'var(--md-bg)',
        boxShadow: '0 1px 0 rgba(232,224,213,0.8)',
      }}
      className="sticky top-0 z-50 w-full"
    >
      <div className="mx-auto max-w-6xl flex items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2"
          style={{ textDecoration: 'none' }}
        >
          <div
            className="flex items-center justify-center w-8 h-8 rounded-full text-white text-sm font-bold"
            style={{
              background: 'linear-gradient(135deg, #F4736A, #F9A842)',
            }}
          >
            M
          </div>
          <span
            style={{
              fontFamily: 'var(--font-lora)',
              color: 'var(--md-text)',
              fontSize: '20px',
              fontWeight: 600,
            }}
          >
            MeDemo
          </span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            href="/browse"
            style={{
              color: 'var(--md-text-secondary)',
              fontSize: '15px',
              fontFamily: 'var(--font-plus-jakarta)',
              textDecoration: 'none',
            }}
            className="hover:opacity-70 transition-opacity"
          >
            Browse Doctors
          </Link>
        </div>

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
