# MeDemo — CLAUDE.md (Phase 1)

## Project Overview
MeDemo is a platform that lets healthcare professionals create AI-powered demo
experiences for prospective patients. Skeptical patients can interact with an
AI version of a doctor — trained on that doctor's communication style, voice,
and documented approach — before committing to an appointment.

This is Phase 1: Foundation. The goal is a working project skeleton with
authentication, a database schema, and Supabase fully connected. No UI beyond
basic placeholder pages.

## Tech Stack
- Framework: Next.js 14+ with App Router and TypeScript
- Styling: Tailwind CSS + shadcn/ui
- Database & Auth: Supabase (Postgres + Supabase Auth)
- AI (later phases): Claude API
- Voice (later phases): ElevenLabs + Vapi

## CLI Tools
- Supabase CLI installed via Homebrew — do not reinstall via npm

## Phase 1 Goals
1. Install and configure shadcn/ui
2. Connect to Supabase
3. Implement Supabase Auth with two user roles: doctor and patient
4. Build the database schema (see below)
5. Create placeholder protected routes for each role
6. Set up environment variables correctly

## Database Schema

### profiles
Extends Supabase's built-in auth.users table.
- id (uuid, references auth.users)
- role (enum: 'doctor' | 'patient')
- full_name (text)
- created_at (timestamp)

### doctor_profiles
- id (uuid, primary key)
- user_id (uuid, references profiles.id)
- specialty (text)
- clinic_name (text)
- location (text)
- bio (text)
- elevenlabs_voice_id (text, nullable)
- is_published (boolean, default false)
- created_at (timestamp)

### patient_profiles
- id (uuid, primary key)
- user_id (uuid, references profiles.id)
- date_of_birth (date)
- created_at (timestamp)

## Security Requirements
- Enable RLS on every table — no exceptions
- Write policies so users can only read and write their own data
- Doctors cannot read patient_profiles
- Patients cannot read unpublished doctor_profiles (is_published = false)
- SUPABASE_SERVICE_ROLE_KEY must never be used in frontend code — server-side only
- NEXT_PUBLIC_SUPABASE_ANON_KEY is safe for the browser

## Auth Flow
- Single sign-up page where user selects role (doctor or patient) before
  creating account
- After sign-up, redirect doctor to /onboarding (placeholder for now)
- After sign-up, redirect patient to /browse (placeholder for now)
- Protect routes using Supabase session middleware

## Folder Structure
medemo/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (doctor)/
│   │   └── onboarding/page.tsx    # placeholder
│   ├── (patient)/
│   │   └── browse/page.tsx        # placeholder
│   └── page.tsx                   # landing page placeholder
├── components/
│   └── ui/                        # shadcn components go here
├── lib/
│   └── supabase/
│       ├── client.ts              # browser client
│       └── server.ts              # server client
├── middleware.ts                   # route protection
├── .env.local                      # environment variables — never push to GitHub
└── CLAUDE.md

## Environment Variables
Required in .env.local:
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

Get these from your Supabase project settings under API.

## Conventions
- All components use TypeScript with explicit types — no any
- Use Supabase server client for all data fetching in Server Components
- Use Supabase browser client only in Client Components
- Route groups (parentheses folders) to separate doctor and patient experiences
- shadcn/ui for all UI components — do not write raw form or button HTML

## What NOT to Build in Phase 1
- No AI integration yet
- No file or video upload yet
- No real onboarding form yet
- No marketplace or search yet
- No real patient-facing experience yet
- Keep placeholder pages minimal — just a heading confirming the route works

## Definition of Done for Phase 1
- [ ] Supabase connected and environment variables working
- [ ] Doctor can sign up, is stored in DB with role = 'doctor',
      lands on /onboarding placeholder
- [ ] Patient can sign up, is stored in DB with role = 'patient',
      lands on /browse placeholder
- [ ] Both routes are protected — unauthenticated users redirected to /login
- [ ] RLS enabled on all tables with correct policies
- [ ] Schema tables created in Supabase
- [ ] Code pushed to GitHub