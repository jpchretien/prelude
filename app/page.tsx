'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import Navbar from '@/components/prelude/Navbar'
import PageTransition from '@/components/prelude/PageTransition'

/* ─── Animated blob background ─────────────────────────── */
function BlobBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      <motion.div
        className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full"
        style={{
          background: 'radial-gradient(circle at 55% 45%, rgba(244,115,106,0.08) 0%, transparent 68%)',
          filter: 'blur(50px)',
        }}
        animate={{ x: [0, 18, -10, 0], y: [0, -20, 12, 0], scale: [1, 1.04, 0.97, 1] }}
        transition={{ duration: 9, ease: 'easeInOut', repeat: Infinity }}
      />
      <motion.div
        className="absolute -bottom-32 -left-32 w-[460px] h-[460px] rounded-full"
        style={{
          background: 'radial-gradient(circle at 45% 55%, rgba(61,189,181,0.06) 0%, transparent 68%)',
          filter: 'blur(50px)',
        }}
        animate={{ x: [0, -14, 8, 0], y: [0, 16, -10, 0], scale: [1, 0.96, 1.05, 1] }}
        transition={{ duration: 11, ease: 'easeInOut', repeat: Infinity, delay: 1.8 }}
      />
      <motion.div
        className="absolute top-1/2 -left-16 w-[280px] h-[280px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(244,115,106,0.06) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
        animate={{ x: [0, 10, -6, 0], y: [0, -12, 14, 0], scale: [1, 1.03, 0.98, 1] }}
        transition={{ duration: 13, ease: 'easeInOut', repeat: Infinity, delay: 3.5 }}
      />
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        style={{ opacity: 0.04 }}
        aria-hidden
      >
        <defs>
          <pattern id="medical-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <rect x="44" y="8" width="5" height="16" rx="2.5" fill="#F4736A" />
            <rect x="37" y="15" width="19" height="5" rx="2.5" fill="#F4736A" />
            <path d="M50 68 C50 62 42 59 42 64 C42 70 50 75 50 75 C50 75 58 70 58 64 C58 59 50 62 50 68Z" fill="#3DBDB5" />
            <g transform="translate(12, 38)" fill="none" stroke="#F4736A" strokeWidth="2" strokeLinecap="round">
              <path d="M4 0 Q4 6 10 6 Q16 6 16 0" />
              <path d="M10 6 L10 16" />
              <circle cx="10" cy="18" r="3" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#medical-pattern)" />
      </svg>
    </div>
  )
}

/* ─── Hero illustration ─────────────────────────────────── */
function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 440 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[460px]"
      aria-hidden
    >
      {/* Warm background oval */}
      <ellipse cx="220" cy="212" rx="208" ry="184" fill="#FEF3E2" />
      <circle cx="396" cy="58" r="38" fill="#E8F8F7" opacity="0.65" />
      <circle cx="42" cy="326" r="28" fill="#F0EBF8" opacity="0.6" />
      <circle cx="56" cy="86" r="20" fill="#FFF3E0" opacity="0.55" />

      {/* Floating decorative elements */}
      {/* Coral heart */}
      <path d="M66 174 C66 167 57 164 57 170 C57 176 66 183 66 183 C66 183 75 176 75 170 C75 164 66 167 66 174Z" fill="#F4736A" opacity="0.55" />
      {/* Teal plus */}
      <rect x="372" y="175" width="4" height="18" rx="2" fill="#3DBDB5" opacity="0.5" />
      <rect x="365" y="182" width="18" height="4" rx="2" fill="#3DBDB5" opacity="0.5" />
      {/* Amber sparkle */}
      <path d="M392 308 L394 300 L396 308 L404 308 L398 313 L400 321 L394 316 L388 321 L390 313 L384 308Z" fill="#F9A842" opacity="0.48" />
      {/* Sage leaf */}
      <path d="M44 188 Q56 170 72 179 Q56 196 44 188Z" fill="#72B89A" opacity="0.6" />
      {/* Lavender small heart */}
      <path d="M406 158 C406 154 400 152 400 155 C400 158 406 161 406 161 C406 161 412 158 412 155 C412 152 406 154 406 158Z" fill="#A78BCA" opacity="0.6" />
      {/* Small sage dot cluster */}
      <circle cx="52" cy="250" r="4" fill="#72B89A" opacity="0.35" />
      <circle cx="62" cy="244" r="2.5" fill="#72B89A" opacity="0.25" />
      {/* Amber small ring */}
      <circle cx="400" cy="240" r="7" fill="none" stroke="#F9A842" strokeWidth="2" opacity="0.4" />

      {/* ── Chat device (center) ── */}
      {/* Phone shadow */}
      <rect x="179" y="125" width="94" height="164" rx="18" fill="rgba(0,0,0,0.06)" transform="translate(3,4)" />
      {/* Phone frame */}
      <rect x="179" y="125" width="94" height="164" rx="18" fill="white" />
      <rect x="179" y="125" width="94" height="164" rx="18" fill="none" stroke="#E8E0D5" strokeWidth="1.5" />
      {/* Notch */}
      <rect x="208" y="129" width="36" height="6" rx="3" fill="#EDE5D8" />
      {/* Header — coral tint with avatar */}
      <rect x="187" y="143" width="78" height="24" rx="8" fill="#F4736A" opacity="0.1" />
      <circle cx="198" cy="155" r="8" fill="#F4736A" opacity="0.28" />
      <rect x="212" y="151" width="34" height="3.5" rx="1.75" fill="#F4736A" opacity="0.35" />
      <rect x="212" y="157" width="22" height="3" rx="1.5" fill="#F4736A" opacity="0.2" />
      {/* Divider */}
      <line x1="187" y1="173" x2="265" y2="173" stroke="#F0EBE2" strokeWidth="1" />
      {/* Patient bubble (left, coral) */}
      <rect x="187" y="179" width="58" height="21" rx="10.5" fill="#F4736A" opacity="0.16" />
      <path d="M200 200 L195 207 L205 200" fill="#F4736A" opacity="0.16" />
      <rect x="193" y="184" width="36" height="3.5" rx="1.75" fill="#F4736A" opacity="0.5" />
      <rect x="193" y="190" width="26" height="3" rx="1.5" fill="#F4736A" opacity="0.32" />
      {/* Doctor bubble (right, teal) */}
      <rect x="207" y="214" width="58" height="26" rx="10.5" fill="#3DBDB5" opacity="0.14" />
      <path d="M252 240 L258 248 L246 240" fill="#3DBDB5" opacity="0.14" />
      <rect x="215" y="219" width="40" height="3.5" rx="1.75" fill="#3DBDB5" opacity="0.5" />
      <rect x="215" y="225" width="32" height="3" rx="1.5" fill="#3DBDB5" opacity="0.38" />
      <rect x="215" y="231" width="24" height="3" rx="1.5" fill="#3DBDB5" opacity="0.25" />
      {/* Patient bubble 2 */}
      <rect x="187" y="248" width="52" height="19" rx="9.5" fill="#F4736A" opacity="0.16" />
      <rect x="193" y="253" width="30" height="3.5" rx="1.75" fill="#F4736A" opacity="0.45" />
      <rect x="193" y="259" width="20" height="3" rx="1.5" fill="#F4736A" opacity="0.28" />
      {/* Typing indicator */}
      <rect x="207" y="274" width="38" height="12" rx="6" fill="#3DBDB5" opacity="0.1" />
      <circle cx="219" cy="280" r="2.2" fill="#3DBDB5" opacity="0.45" />
      <circle cx="227" cy="280" r="2.2" fill="#3DBDB5" opacity="0.45" />
      <circle cx="235" cy="280" r="2.2" fill="#3DBDB5" opacity="0.45" />

      {/* ── Patient figure (left) ── */}
      {/* Body — lavender top */}
      <path d="M74 352 Q74 308 78 298 Q89 278 114 275 Q139 278 150 298 Q154 308 154 352 Q114 362 74 352Z" fill="#C5B0E8" />
      {/* Neck */}
      <rect x="108" y="258" width="12" height="20" rx="6" fill="#F5C5A3" />
      {/* Head */}
      <circle cx="114" cy="242" r="33" fill="#F5C5A3" />
      {/* Hair — bun */}
      <path d="M84 232 Q86 202 114 198 Q142 202 144 232 Q134 215 114 213 Q94 215 84 232Z" fill="#C17B5E" />
      <circle cx="114" cy="199" r="10" fill="#C17B5E" />
      {/* Ear */}
      <ellipse cx="82" cy="243" rx="5" ry="6.5" fill="#F0B895" />
      <ellipse cx="146" cy="243" rx="5" ry="6.5" fill="#F0B895" />
      {/* Eyes */}
      <circle cx="106" cy="240" r="2.8" fill="#5A3E2B" />
      <circle cx="122" cy="240" r="2.8" fill="#5A3E2B" />
      <circle cx="107" cy="239" r="1" fill="white" />
      <circle cx="123" cy="239" r="1" fill="white" />
      {/* Smile */}
      <path d="M107 251 Q114 258 121 251" fill="none" stroke="#5A3E2B" strokeWidth="2" strokeLinecap="round" />
      {/* Rosy cheeks */}
      <ellipse cx="100" cy="248" rx="7" ry="4" fill="#F4736A" opacity="0.12" />
      <ellipse cx="128" cy="248" rx="7" ry="4" fill="#F4736A" opacity="0.12" />
      {/* Right arm reaching toward screen */}
      <path d="M150 308 Q166 298 172 290" stroke="#C5B0E8" strokeWidth="13" strokeLinecap="round" fill="none" />
      {/* Left arm */}
      <path d="M74 308 Q60 316 54 326" stroke="#C5B0E8" strokeWidth="13" strokeLinecap="round" fill="none" />

      {/* ── Doctor figure (right) ── */}
      {/* White coat */}
      <path d="M288 352 Q288 308 292 298 Q303 278 330 275 Q357 278 368 298 Q372 308 372 352 Q330 362 288 352Z" fill="#F9F9F9" />
      {/* Coat lapels */}
      <path d="M318 278 L330 294 L342 278" fill="none" stroke="#DCDCDC" strokeWidth="1.5" />
      {/* Teal undershirt */}
      <path d="M322 280 Q330 292 338 280" fill="none" stroke="#3DBDB5" strokeWidth="2.8" strokeLinecap="round" />
      {/* Coat pocket */}
      <rect x="338" y="310" width="18" height="22" rx="5" fill="none" stroke="#DCDCDC" strokeWidth="1.2" />
      <rect x="342" y="308" width="10" height="5" rx="2.5" fill="#DCDCDC" opacity="0.5" />
      {/* Neck */}
      <rect x="324" y="258" width="12" height="20" rx="6" fill="#FFE0CC" />
      {/* Head */}
      <circle cx="330" cy="241" r="35" fill="#FFE0CC" />
      {/* Hair */}
      <path d="M299 229 Q301 197 330 193 Q359 197 361 229 Q351 211 330 209 Q309 211 299 229Z" fill="#3D2B1F" />
      {/* Ear */}
      <ellipse cx="296" cy="242" rx="5" ry="6.5" fill="#F5C8B0" />
      <ellipse cx="364" cy="242" rx="5" ry="6.5" fill="#F5C8B0" />
      {/* Eyes */}
      <circle cx="321" cy="239" r="2.8" fill="#3D2B1F" />
      <circle cx="339" cy="239" r="2.8" fill="#3D2B1F" />
      <circle cx="322" cy="238" r="1" fill="white" />
      <circle cx="340" cy="238" r="1" fill="white" />
      {/* Smile */}
      <path d="M323 250 Q330 257 337 250" fill="none" stroke="#3D2B1F" strokeWidth="2" strokeLinecap="round" />
      {/* Cheeks */}
      <ellipse cx="315" cy="247" rx="7" ry="4" fill="#F4736A" opacity="0.1" />
      <ellipse cx="345" cy="247" rx="7" ry="4" fill="#F4736A" opacity="0.1" />
      {/* Stethoscope */}
      <path d="M318 285 Q312 275 314 287 Q314 294 318 296" fill="none" stroke="#3DBDB5" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="319" cy="298" r="5" fill="none" stroke="#3DBDB5" strokeWidth="2" />
      {/* Left arm reaching toward screen */}
      <path d="M288 308 Q274 296 270 288" stroke="#F9F9F9" strokeWidth="13" strokeLinecap="round" fill="none" />
      {/* Right arm */}
      <path d="M372 308 Q386 316 390 326" stroke="#F9F9F9" strokeWidth="13" strokeLinecap="round" fill="none" />

      {/* Ground shadow */}
      <ellipse cx="222" cy="362" rx="188" ry="10" fill="#EDE5D8" opacity="0.38" />
    </svg>
  )
}

/* ─── Card illustrations ────────────────────────────────── */
function BrowseIllustration() {
  return (
    <svg viewBox="0 0 92 78" fill="none" xmlns="http://www.w3.org/2000/svg" width="92" height="78" aria-hidden>
      {/* Doctor list panel */}
      <rect x="30" y="6" width="56" height="66" rx="12" fill="#FFF0EE" />
      <rect x="30" y="6" width="56" height="66" rx="12" fill="none" stroke="#F4736A" strokeWidth="1.5" opacity="0.35" />
      {/* Search bar at top of panel */}
      <rect x="36" y="13" width="44" height="10" rx="5" fill="#F4736A" opacity="0.12" />
      <circle cx="43" cy="18" r="3" fill="none" stroke="#F4736A" strokeWidth="1.2" opacity="0.5" />
      <path d="M45.5 20.5 L48 23" stroke="#F4736A" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
      <rect x="50" y="16" width="24" height="2.5" rx="1.25" fill="#F4736A" opacity="0.2" />
      {/* Entry 1 — highlighted */}
      <rect x="36" y="28" width="44" height="14" rx="7" fill="#F4736A" opacity="0.18" />
      <circle cx="44" cy="35" r="5" fill="#F4736A" opacity="0.45" />
      <rect x="52" y="32" width="20" height="3" rx="1.5" fill="#F4736A" opacity="0.65" />
      <rect x="52" y="37" width="14" height="2.5" rx="1.25" fill="#F4736A" opacity="0.38" />
      {/* Entry 2 */}
      <rect x="36" y="47" width="44" height="12" rx="6" fill="#F4736A" opacity="0.07" />
      <circle cx="44" cy="53" r="5" fill="#6B6B6B" opacity="0.2" />
      <rect x="52" y="50" width="18" height="2.5" rx="1.25" fill="#6B6B6B" opacity="0.22" />
      <rect x="52" y="55" width="12" height="2" rx="1" fill="#6B6B6B" opacity="0.14" />
      {/* Entry 3 */}
      <rect x="36" y="63" width="44" height="5" rx="2.5" fill="#F4736A" opacity="0.06" />

      {/* Person figure */}
      {/* Body */}
      <path d="M4 75 Q4 56 7 50 Q13 40 21 39 Q29 40 35 50 Q38 56 38 75" fill="#F4736A" opacity="0.18" />
      {/* Neck */}
      <rect x="17" y="31" width="8" height="10" rx="4" fill="#F5C5A3" />
      {/* Head */}
      <circle cx="21" cy="25" r="12" fill="#F5C5A3" />
      {/* Hair */}
      <path d="M10 21 Q11 10 21 8 Q31 10 32 21 Q28 13 21 12 Q14 13 10 21Z" fill="#C17B5E" />
      {/* Eyes */}
      <circle cx="17.5" cy="24" r="1.5" fill="#5A3E2B" />
      <circle cx="24.5" cy="24" r="1.5" fill="#5A3E2B" />
      {/* Smile */}
      <path d="M18 29 Q21 32 24 29" fill="none" stroke="#5A3E2B" strokeWidth="1.2" strokeLinecap="round" />
      {/* Pointing arm */}
      <path d="M33 54 Q38 48 36 42" stroke="#F5C5A3" strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="35" cy="41" r="3" fill="#F5C5A3" />
    </svg>
  )
}

function ChatIllustration() {
  return (
    <svg viewBox="0 0 92 78" fill="none" xmlns="http://www.w3.org/2000/svg" width="92" height="78" aria-hidden>
      {/* Doctor bubble (teal, upper right) */}
      <rect x="26" y="6" width="60" height="36" rx="14" fill="#3DBDB5" opacity="0.15" />
      <path d="M42 42 L36 52 L52 42" fill="#3DBDB5" opacity="0.15" />
      {/* Doctor avatar chip */}
      <circle cx="38" cy="24" r="9" fill="#3DBDB5" opacity="0.28" />
      {/* Stethoscope in circle */}
      <path d="M35 22 Q35 26 38 26 Q41 26 41 22" fill="none" stroke="#3DBDB5" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="38" cy="27" r="1.5" fill="none" stroke="#3DBDB5" strokeWidth="1.2" />
      {/* Doctor message lines */}
      <rect x="51" y="16" width="28" height="3.5" rx="1.75" fill="#3DBDB5" opacity="0.6" />
      <rect x="51" y="22" width="22" height="3.5" rx="1.75" fill="#3DBDB5" opacity="0.44" />
      <rect x="51" y="28" width="28" height="3.5" rx="1.75" fill="#3DBDB5" opacity="0.32" />
      <rect x="51" y="34" width="16" height="3.5" rx="1.75" fill="#3DBDB5" opacity="0.22" />

      {/* Patient bubble (coral, lower left) */}
      <rect x="6" y="38" width="56" height="30" rx="14" fill="#F4736A" opacity="0.13" />
      <path d="M46 68 L52 78 L38 68" fill="#F4736A" opacity="0.13" />
      {/* Patient avatar chip */}
      <circle cx="18" cy="53" r="9" fill="#F4736A" opacity="0.25" />
      {/* Person silhouette in circle */}
      <circle cx="18" cy="50" r="3" fill="#F4736A" opacity="0.5" />
      <path d="M12 58 Q12 54 18 54 Q24 54 24 58" fill="#F4736A" opacity="0.4" />
      {/* Patient message lines */}
      <rect x="32" y="44" width="24" height="3.5" rx="1.75" fill="#F4736A" opacity="0.55" />
      <rect x="32" y="51" width="20" height="3.5" rx="1.75" fill="#F4736A" opacity="0.4" />
      <rect x="32" y="58" width="24" height="3.5" rx="1.75" fill="#F4736A" opacity="0.28" />

      {/* Floating small heart between bubbles */}
      <path d="M80 44 C80 41 76 40 76 42.5 C76 45 80 47.5 80 47.5 C80 47.5 84 45 84 42.5 C84 40 80 41 80 44Z" fill="#F9A842" opacity="0.5" />
    </svg>
  )
}

function CalendarIllustration() {
  return (
    <svg viewBox="0 0 92 78" fill="none" xmlns="http://www.w3.org/2000/svg" width="92" height="78" aria-hidden>
      {/* Calendar body */}
      <rect x="10" y="14" width="68" height="58" rx="12" fill="#F4EFFC" />
      <rect x="10" y="14" width="68" height="58" rx="12" fill="none" stroke="#A78BCA" strokeWidth="1.5" opacity="0.4" />
      {/* Header bar */}
      <rect x="10" y="14" width="68" height="22" rx="12" fill="#A78BCA" opacity="0.22" />
      <rect x="10" y="25" width="68" height="11" fill="#A78BCA" opacity="0.22" />
      {/* Month label */}
      <rect x="28" y="19" width="32" height="5" rx="2.5" fill="#A78BCA" opacity="0.55" />
      {/* Hook rings */}
      <rect x="28" y="10" width="6" height="10" rx="3" fill="#A78BCA" opacity="0.5" />
      <rect x="54" y="10" width="6" height="10" rx="3" fill="#A78BCA" opacity="0.5" />
      {/* Day grid */}
      {/* Row 1 */}
      <circle cx="24" cy="50" r="4.5" fill="#A78BCA" opacity="0.15" />
      <circle cx="38" cy="50" r="4.5" fill="#A78BCA" opacity="0.15" />
      <circle cx="52" cy="50" r="4.5" fill="#A78BCA" opacity="0.15" />
      <circle cx="66" cy="50" r="4.5" fill="#A78BCA" opacity="0.15" />
      {/* Row 2 */}
      <circle cx="24" cy="64" r="4.5" fill="#A78BCA" opacity="0.15" />
      {/* Highlighted date (checkmark day) */}
      <circle cx="38" cy="64" r="8" fill="#A78BCA" opacity="0.3" />
      <circle cx="38" cy="64" r="8" fill="none" stroke="#A78BCA" strokeWidth="1.5" opacity="0.5" />
      {/* Checkmark */}
      <path d="M34 64 L37 67 L43 60" stroke="#A78BCA" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
      <circle cx="52" cy="64" r="4.5" fill="#A78BCA" opacity="0.15" />
      <circle cx="66" cy="64" r="4.5" fill="#A78BCA" opacity="0.15" />

      {/* Floating check badge */}
      <circle cx="74" cy="22" r="10" fill="#72B89A" opacity="0.9" />
      <path d="M69.5 22 L72.5 25 L78.5 18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ─── How It Works card ─────────────────────────────────── */
function HowItWorksCard({
  step,
  illustration,
  title,
  body,
  color,
  delay,
}: {
  step: number
  illustration: React.ReactNode
  title: string
  body: string
  color: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="flex flex-col gap-4 p-8"
      style={{
        backgroundColor: 'var(--md-surface)',
        borderRadius: '20px',
        boxShadow: `0 4px 20px rgba(0,0,0,0.05), 0 1px 4px ${color}22`,
      }}
    >
      {/* Illustration */}
      <div
        className="flex items-center justify-center rounded-2xl"
        style={{
          height: '88px',
          backgroundColor: `${color}0c`,
        }}
      >
        {illustration}
      </div>
      <div>
        <div
          className="text-xs font-semibold uppercase tracking-widest mb-1"
          style={{ color, fontFamily: 'var(--font-plus-jakarta)' }}
        >
          Step {step}
        </div>
        <h3
          className="text-lg font-semibold mb-2"
          style={{ color: 'var(--md-text)', fontFamily: 'var(--font-plus-jakarta)' }}
        >
          {title}
        </h3>
        <p
          style={{
            color: 'var(--md-text-secondary)',
            fontSize: '15px',
            lineHeight: '1.65',
            fontFamily: 'var(--font-plus-jakarta)',
          }}
        >
          {body}
        </p>
      </div>
    </motion.div>
  )
}

/* ─── Testimonial organic background ────────────────────── */
function TestimonialBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {/* Coral blob — top right */}
      <svg viewBox="0 0 300 220" className="absolute -top-8 -right-12 w-64 h-48 opacity-[0.07]" preserveAspectRatio="none">
        <path d="M200 20 C260 0 310 60 290 120 C270 180 200 210 140 190 C80 170 40 110 60 60 C80 10 140 40 200 20Z" fill="#F4736A" />
      </svg>
      {/* Teal blob — bottom left */}
      <svg viewBox="0 0 280 200" className="absolute -bottom-6 -left-10 w-56 h-44 opacity-[0.07]" preserveAspectRatio="none">
        <path d="M80 180 C20 200 -10 130 10 80 C30 30 100 10 160 30 C220 50 250 120 220 160 C190 200 140 160 80 180Z" fill="#3DBDB5" />
      </svg>
      {/* Lavender blob — left center */}
      <svg viewBox="0 0 200 180" className="absolute top-1/2 -left-6 -translate-y-1/2 w-40 h-36 opacity-[0.07]" preserveAspectRatio="none">
        <path d="M60 20 C110 -10 170 30 160 90 C150 150 90 180 40 160 C-10 140 -10 70 20 40 C35 25 40 35 60 20Z" fill="#A78BCA" />
      </svg>
      {/* Amber accent — top left */}
      <svg viewBox="0 0 160 140" className="absolute -top-4 left-1/4 w-32 h-28 opacity-[0.06]" preserveAspectRatio="none">
        <path d="M80 10 C120 0 155 40 140 80 C125 120 75 140 40 120 C5 100 -5 55 20 25 C38 5 50 18 80 10Z" fill="#F9A842" />
      </svg>
      {/* Sage dot cluster — bottom right */}
      <svg viewBox="0 0 120 100" className="absolute bottom-2 right-16 w-24 h-20 opacity-[0.09]" preserveAspectRatio="none">
        <circle cx="30" cy="60" r="22" fill="#72B89A" />
        <circle cx="70" cy="35" r="16" fill="#72B89A" />
        <circle cx="95" cy="70" r="12" fill="#72B89A" />
      </svg>
    </div>
  )
}

/* ─── Stagger container ─────────────────────────────────── */
const heroContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
}
const heroItem = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

/* ─── Page ──────────────────────────────────────────────── */
export default function LandingPage() {
  return (
    <PageTransition>
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--md-bg)' }}>
      <Navbar />

      {/* ── Hero ── */}
      <section className="relative flex items-center justify-center px-6 pt-20 pb-24 overflow-hidden">
        <BlobBg />

        <div className="relative z-10 max-w-5xl mx-auto w-full flex flex-col md:flex-row items-center gap-10 md:gap-16">

          {/* Left: text */}
          <motion.div
            className="flex-1 flex flex-col items-center md:items-start text-center md:text-left"
            variants={heroContainer}
            initial="hidden"
            animate="show"
          >
            {/* Eyebrow */}
            <motion.div variants={heroItem}>
              <div
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8 text-sm font-semibold"
                style={{
                  backgroundColor: 'rgba(244,115,106,0.10)',
                  color: 'var(--md-coral)',
                  fontFamily: 'var(--font-plus-jakarta)',
                  border: '1px solid rgba(244,115,106,0.20)',
                }}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--md-coral)' }} />
                Now in beta
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={heroItem}
              className="mb-6 leading-tight"
              style={{
                fontFamily: 'var(--font-lora)',
                fontSize: 'clamp(36px, 5.5vw, 54px)',
                color: 'var(--md-text)',
                fontWeight: 600,
              }}
            >
              Meet your doctor
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                before you book.
              </span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              variants={heroItem}
              className="mb-10 max-w-md"
              style={{
                fontFamily: 'var(--font-plus-jakarta)',
                fontSize: '18px',
                lineHeight: '1.7',
                color: 'var(--md-text-secondary)',
              }}
            >
              Try a real conversation with an AI version of your doctor. No commitment.
              No pressure. Just clarity.
            </motion.p>

            {/* CTAs */}
            <motion.div variants={heroItem} className="flex flex-wrap gap-4 justify-center md:justify-start">
              <Link
                href="/browse"
                className="inline-flex items-center justify-center transition-all hover:-translate-y-0.5"
                style={{
                  background: 'linear-gradient(135deg, #F4736A, #F9A842)',
                  color: '#fff',
                  borderRadius: '28px',
                  padding: '14px 32px',
                  fontSize: '16px',
                  fontFamily: 'var(--font-plus-jakarta)',
                  fontWeight: 600,
                  textDecoration: 'none',
                  boxShadow: '0 4px 20px rgba(244,115,106,0.30)',
                }}
              >
                Find a Doctor
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center transition-all hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'transparent',
                  color: 'var(--md-teal)',
                  border: '2px solid var(--md-teal)',
                  borderRadius: '28px',
                  padding: '14px 32px',
                  fontSize: '16px',
                  fontFamily: 'var(--font-plus-jakarta)',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Are you a doctor?
              </Link>
            </motion.div>

            {/* Trust signal */}
            <motion.p
              variants={heroItem}
              className="mt-8 text-sm"
              style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}
            >
              No account needed to try a demo &middot; Free for patients
            </motion.p>
          </motion.div>

          {/* Right: illustration */}
          <motion.div
            className="flex-1 flex items-center justify-center w-full"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeroIllustration />
          </motion.div>

        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="px-6 py-24" style={{ backgroundColor: 'var(--md-bg)' }}>
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2
              className="mb-3"
              style={{
                fontFamily: 'var(--font-lora)',
                fontSize: '32px',
                fontWeight: 600,
                color: 'var(--md-text)',
              }}
            >
              How it works
            </h2>
            <p style={{ fontFamily: 'var(--font-plus-jakarta)', fontSize: '16px', color: 'var(--md-text-secondary)' }}>
              Three steps to feeling confident about your care.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <HowItWorksCard
              step={1}
              color="#F4736A"
              delay={0}
              illustration={<BrowseIllustration />}
              title="Browse doctors"
              body="Search by specialty or location to find physicians who match what you're looking for."
            />
            <HowItWorksCard
              step={2}
              color="#3DBDB5"
              delay={0.1}
              illustration={<ChatIllustration />}
              title="Try a demo"
              body="Have a real conversation with an AI trained on that doctor's communication style and approach."
            />
            <HowItWorksCard
              step={3}
              color="#A78BCA"
              delay={0.2}
              illustration={<CalendarIllustration />}
              title="Book with confidence"
              body="Schedule your appointment knowing exactly who you're walking in to see."
            />
          </div>
        </div>
      </section>

      {/* ── Social Proof ── */}
      <section className="relative px-6 py-20 overflow-hidden" style={{ backgroundColor: 'var(--md-bg)' }}>
        <TestimonialBg />
        <motion.div
          className="max-w-5xl mx-auto relative z-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="max-w-2xl mx-auto text-center">
          <div
            className="inline-block px-8 py-8 rounded-[20px] w-full"
            style={{
              backgroundColor: 'var(--md-surface)',
              boxShadow: '0 8px 40px rgba(244,115,106,0.10)',
              border: '1px solid rgba(232,224,213,0.7)',
            }}
          >
            <div
              className="text-4xl mb-4 leading-none"
              style={{ color: 'var(--md-coral)', fontFamily: 'Georgia, serif' }}
            >
              &ldquo;
            </div>
            <p
              className="mb-6 text-lg leading-relaxed"
              style={{ fontFamily: 'var(--font-lora)', color: 'var(--md-text)', fontStyle: 'italic' }}
            >
              I was so anxious about seeing a new cardiologist. Getting to talk to the AI version first
              made me feel like I already knew her walking in. I didn&apos;t cancel.
            </p>
            <div className="flex items-center justify-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                style={{ background: 'linear-gradient(135deg, #F4736A, #F9A842)' }}
              >
                M
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold" style={{ color: 'var(--md-text)', fontFamily: 'var(--font-plus-jakarta)' }}>
                  Maria T.
                </div>
                <div className="text-xs" style={{ color: 'var(--md-text-secondary)', fontFamily: 'var(--font-plus-jakarta)' }}>
                  Prelude beta user
                </div>
              </div>
            </div>
          </div>
          </div>
        </motion.div>
      </section>

      {/* ── Footer CTA ── */}
      <section className="px-6 py-24 text-center" style={{ backgroundColor: 'var(--md-bg)' }}>
        <motion.div
          className="max-w-5xl mx-auto"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="max-w-xl mx-auto">
          <h2
            className="mb-4"
            style={{ fontFamily: 'var(--font-lora)', fontSize: '32px', fontWeight: 600, color: 'var(--md-text)' }}
          >
            Ready to meet your doctor?
          </h2>
          <p
            className="mb-8"
            style={{ fontFamily: 'var(--font-plus-jakarta)', fontSize: '16px', color: 'var(--md-text-secondary)' }}
          >
            It takes less than two minutes. No account required.
          </p>
          <Link
            href="/browse"
            className="inline-flex items-center justify-center transition-all hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, #F4736A, #F9A842)',
              color: '#fff',
              borderRadius: '28px',
              padding: '14px 36px',
              fontSize: '16px',
              fontFamily: 'var(--font-plus-jakarta)',
              fontWeight: 600,
              textDecoration: 'none',
              boxShadow: '0 4px 20px rgba(244,115,106,0.30)',
            }}
          >
            Browse doctors
          </Link>
          </div>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer
        className="px-6 py-8 text-center text-sm"
        style={{
          borderTop: '1px solid rgba(232,224,213,0.6)',
          color: 'var(--md-text-secondary)',
          fontFamily: 'var(--font-plus-jakarta)',
          backgroundColor: 'var(--md-bg)',
        }}
      >
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <span style={{ fontFamily: 'var(--font-lora)', fontWeight: 600, color: 'var(--md-text)' }}>
            Prelude
          </span>
          <span>© 2026 Prelude. For demonstration purposes only — not a medical service.</span>
          <div className="flex gap-5">
            <Link href="/signup" className="hover:opacity-70 transition-opacity" style={{ color: 'inherit', textDecoration: 'none' }}>
              For doctors
            </Link>
            <Link href="/browse" className="hover:opacity-70 transition-opacity" style={{ color: 'inherit', textDecoration: 'none' }}>
              Find a doctor
            </Link>
          </div>
        </div>
      </footer>
    </div>
    </PageTransition>
  )
}
