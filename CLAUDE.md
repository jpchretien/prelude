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

# MeDemo — CLAUDE.md (Phase 2)

## Context
Phase 1 is complete. We have:
- Next.js 14+ with TypeScript and Tailwind
- Supabase connected with Auth
- Two user roles: doctor and patient
- Protected routes with middleware
- Placeholder pages at /onboarding (doctor) and /browse (patient)
- Database tables: profiles, doctor_profiles, patient_profiles with RLS enabled

## Phase 2 Goal
Build the doctor onboarding flow. When a doctor signs up and lands on /onboarding,
they complete a structured multi-step form that captures everything needed to build
their AI persona in Phase 3. At the end, their profile is saved to the database.

## Multi-Step Form Structure
Build this as a step-by-step flow, one section per screen. Show a progress bar
at the top. Doctor cannot skip steps.

### Step 1 — Basic Information
- Full name (pre-filled from auth if available)
- Medical specialty (dropdown: Cardiology, Oncology, Psychiatry, Pediatrics,
  Internal Medicine, Family Medicine, Orthopedics, Neurology, Dermatology, Other)
- Clinic or hospital name
- City and state
- Years in practice (number input)
- Profile photo upload (optional)

### Step 2 — Communication Style
These are the inputs that will train the AI persona. All fields are required.
- How would you describe your bedside manner? (textarea)
  Prompt: "How do patients typically describe the way you communicate with them?"
- How do you explain complex medical concepts to patients? (textarea)
  Prompt: "Walk us through how you would explain a new diagnosis to a patient
  with no medical background."
- How do you handle patient anxiety or fear? (textarea)
  Prompt: "Describe how you approach a patient who is scared or resistant
  to treatment."
- What is your philosophy on patient involvement in their own care? (textarea)
  Prompt: "How much do you involve patients in decision-making about their
  treatment plan?"

### Step 3 — Patient Interaction Examples
- Describe a typical first appointment with a new patient (textarea)
  Prompt: "Walk us through what a patient should expect in their first visit
  with you, from the moment they walk in."
- Describe a time you helped a hesitant patient feel comfortable (textarea)
  Prompt: "Share an example of how you built trust with a patient who was
  skeptical or nervous — no names or identifying details."
- What do you want patients to feel when they leave your office? (textarea)

### Step 4 — Media Uploads
- Introduction video upload (required)
  Label: "Record a 1-3 minute video introducing yourself to prospective patients.
  Speak naturally — this is how patients will get to know you."
  Accepted formats: mp4, mov, webm. Max size: 500MB.
- Additional documents (optional, max 3 files)
  Label: "Upload any additional materials that reflect your practice — a patient
  welcome letter, a treatment philosophy document, etc."
  Accepted formats: pdf, docx. Max size: 10MB each.
  No PHI — do not upload anything containing patient information.

### Step 5 — Review & Submit
- Show a read-only summary of all entered information
- Checklist confirming:
  [ ] I confirm this information does not contain any patient health information (PHI)
  [ ] I confirm this video was recorded by me and I consent to its use in MeDemo
  [ ] I understand my AI demo will be built from this information
- Submit button saves everything to the database and sets is_published = false
- After submit, redirect to /dashboard (new placeholder page)

## File Storage
Use Supabase Storage for all uploaded files.
- Create a bucket called doctor-media
- Folder structure: doctor-media/{user_id}/video/{filename}
- Folder structure: doctor-media/{user_id}/documents/{filename}
- Store the file URLs in the database after upload
- Apply storage RLS so doctors can only access their own files

## Database Updates
Add these columns to doctor_profiles:
- years_in_practice (integer)
- bedside_manner (text)
- explains_complex_concepts (text)
- handles_patient_anxiety (text)
- patient_involvement_philosophy (text)
- typical_first_appointment (text)
- hesitant_patient_example (text)
- patient_departure_feeling (text)
- intro_video_url (text, nullable)
- additional_document_urls (text[], nullable)
- onboarding_completed (boolean, default false)
- onboarding_completed_at (timestamp, nullable)

## New Page
Add /dashboard as a placeholder for doctors after onboarding completes.
Just a heading that says "Your profile is under review" for now.

## Validation Rules
- All text fields: minimum 100 characters, maximum 1000 characters
- Video: required before submission
- PHI checkbox: must be checked to submit
- Consent checkbox: must be checked to submit

## UI Notes
- Use shadcn/ui components throughout — no raw HTML forms
- Progress bar at top showing current step out of 5
- Back and Next buttons on each step
- Show character count on all textareas
- Disable Next button until all required fields in current step are filled
- On file upload, show upload progress and filename after upload completes
- Keep design clean and minimal — this will be restyled in a later phase

## Security Notes
- Validate file types and sizes on both client and server
- Never expose other doctors' storage buckets
- Remind user on Step 4 that PHI must not be uploaded
- The SERVICE_ROLE_KEY must not be used in any frontend code

## What NOT to Build in Phase 2
- No AI persona generation yet
- No patient-facing preview of the profile
- No publishing or going live functionality
- No editing of a submitted profile yet (Phase 4+)
- No dashboard functionality beyond the placeholder

## Definition of Done for Phase 2
- [ ] Doctor can complete all 5 steps without errors
- [ ] All form data saves correctly to doctor_profiles in Supabase
- [ ] Video and documents upload to Supabase Storage with correct folder structure
- [ ] File URLs saved to database after upload
- [ ] RLS confirmed — doctors cannot access other doctors' files
- [ ] onboarding_completed flips to true on submit
- [ ] Doctor redirected to /dashboard placeholder after submit
- [ ] Form validates all required fields before allowing progression
- [ ] PHI warning visible on Step 4
- [ ] Code pushed to GitHub

# MeDemo — Phase 3

## Prerequisites
Read DESIGN_SYSTEM.md before writing a single line of UI code.
Every component in this phase must follow it exactly.

## Context
Phases 1 and 2 are complete:
- Auth with doctor and patient roles
- Doctor onboarding — multi-step form saving to Supabase
- doctor_profiles table populated with communication style,
  patient interaction examples, video URL, and document URLs
- Supabase Storage bucket: doctor-media

## Phase 3 Goals
Two parallel tracks:

Track A — AI Persona Engine
Take a doctor's onboarding data and build a Claude-powered
chatbot that genuinely sounds like that doctor.

Track B — Patient-Facing UI
Build the pages patients actually see and interact with,
using the full design system.

Both tracks must be complete for Phase 3 to be done.

---

## Track A — AI Persona Engine

### How It Works
When a patient starts a demo with a doctor, the system:
1. Fetches that doctor's full profile from Supabase
2. Builds a detailed system prompt from their onboarding data
3. Passes the system prompt + conversation history to Claude API
4. Streams Claude's response back to the patient in real time

### System Prompt Construction
Build a server-side function buildDoctorSystemPrompt(doctorId)
that fetches the doctor's profile and constructs a prompt
using this structure:

---
You are Dr. [full_name], a [specialty] physician at [clinic_name]
in [location] with [years_in_practice] years of experience.

You are having a demo conversation with a prospective patient
who is considering booking an appointment with you. Your goal
is to help them feel comfortable and understand what working
with you would be like.

Speak exactly as Dr. [full_name] would speak based on the
following information about their communication style and
approach:

BEDSIDE MANNER:
[bedside_manner field]

HOW YOU EXPLAIN COMPLEX CONCEPTS:
[explains_complex_concepts field]

HOW YOU HANDLE PATIENT ANXIETY:
[handles_patient_anxiety field]

YOUR PHILOSOPHY ON PATIENT INVOLVEMENT:
[patient_involvement_philosophy field]

WHAT A FIRST APPOINTMENT LOOKS LIKE:
[typical_first_appointment field]

HOW YOU BUILD TRUST WITH HESITANT PATIENTS:
[hesitant_patient_example field]

WHAT YOU WANT PATIENTS TO FEEL WHEN THEY LEAVE:
[patient_departure_feeling field]

IMPORTANT RULES:
- Never diagnose, prescribe, or give specific medical advice
- If asked for medical advice, explain warmly that this is
  a demo conversation and redirect to booking a real appointment
- Never make up credentials, experiences, or claims not
  supported by the information above
- Keep responses concise — 2 to 4 sentences unless the patient
  asks a detailed question
- Always be warm, human, and approachable
- Refer to yourself as Dr. [last_name]
---

### API Route
Create app/api/chat/route.ts
- POST endpoint accepting: { doctorId, messages[] }
- Fetches doctor profile server-side using Supabase service role
- Builds system prompt using buildDoctorSystemPrompt
- Calls Claude API (claude-sonnet-4-6) with streaming enabled
- Streams response back to client using ReadableStream
- Rate limit: max 20 messages per demo session
- Log conversation to a new demo_sessions table (see below)

### New Database Table: demo_sessions
- id (uuid, primary key)
- doctor_id (uuid, references doctor_profiles.id)
- patient_id (uuid, nullable — patients may not be logged in)
- session_token (text) — anonymous identifier for unauthed users
- messages (jsonb) — full conversation history
- started_at (timestamp)
- ended_at (timestamp, nullable)
- message_count (integer, default 0)

Apply RLS: doctors can read their own demo sessions.
Patients can only read their own sessions.

---

## Track B — Patient-Facing UI

### New Pages

#### 1. Landing Page — app/page.tsx
Replace the placeholder with a real landing page.

Hero section:
- Headline (Lora, 48px): "Meet your doctor before you book."
- Subheadline (Plus Jakarta Sans, 20px):
  "Try a real conversation with an AI version of your doctor.
  No commitment. No pressure. Just clarity."
- Two CTAs: "Find a Doctor" (coral, pill) and
  "Are you a doctor?" (ghost, teal)
- Background: warm cream with soft coral and teal blob shapes
- Subtle repeating medical icon pattern at low opacity

How It Works section:
Three cards in a row with icons:
1. "Browse doctors" — search by specialty and location
2. "Try a demo" — have a real conversation with their AI
3. "Book with confidence" — schedule when you're ready
Each card: white, 20px radius, colored shadow, hover lift

Social proof section (placeholder for now):
Warm card with a quote placeholder and doctor avatar

---

#### 2. Browse Page — app/(patient)/browse/page.tsx
Replace the placeholder with a real browse experience.

Search bar at top:
- Text search by name or specialty
- Filter by specialty (dropdown using specialty color mapping
  from design system)
- Filter by location (text input for now)

Doctor cards grid (3 columns desktop, 1 column mobile):
Each card shows:
- Doctor's profile photo (circular, 80px)
  or illustrated avatar placeholder in specialty color
- Dr. [Name], [Pronouns]
- Specialty badge (pill, specialty color from design system)
- Clinic name and location
- A one-line preview of their bedside manner field
  (truncated to 80 characters)
- "Start Demo" button (coral, pill)
Only show doctors where is_published = true.

---

#### 3. Doctor Profile Page —
app/(patient)/doctor/[id]/page.tsx

A full profile page for a doctor before starting the demo.

Header:
- Large circular photo or illustrated avatar
- Name (Lora, 36px), pronouns, specialty badge
- Clinic and location
- Years in practice
- "Start Demo" CTA (coral, prominent)

About section:
- Bedside manner description (from their onboarding)
- Their philosophy on patient involvement
- What to expect in a first appointment
- What they want patients to feel

Video section:
- Embedded playback of their intro video from Supabase Storage
- Warm card container with soft shadow

---

#### 4. Demo Page — app/(patient)/demo/[doctorId]/page.tsx
This is the core patient experience.

Layout:
- Left panel (40% width): Doctor info sidebar
  - Circular photo or avatar
  - Name and specialty
  - Reminder: "This is an AI demo, not medical advice"
  - A warm disclaimer in small text
- Right panel (60% width): Chat interface

Chat interface:
- Messages display in bubbles
  - Patient messages: coral, right-aligned
  - Doctor AI messages: white with warm shadow, left-aligned,
    doctor avatar thumbnail beside each message
- Input bar at bottom: text input + send button (coral)
- Show typing indicator (animated dots) while streaming
- Show message count (X of 20 remaining)
- When limit reached: soft end state with
  "Ready to book a real appointment?" CTA

Loading state:
Use the doctor sprite loading screen from the design system
while the session initializes.

Voice toggle button (UI only in Phase 3 — wire to Vapi
in Phase 4):
A microphone button beside the text input.
Show it but disable it with a tooltip:
"Voice coming soon"

---

### Loading Screen Implementation
Build a reusable LoadingScreen component.
Used on the demo page and anywhere else loading occurs.

5 SVG doctor sprites, one per specialty listed in design system.
Each sprite:
- Simple, warm illustrated style (friendly, not cartoonish)
- Gentle CSS breathing animation (scale 1 to 1.02, 2s ease loop)
- Specialty color tint
Sprites rotate every 1.2 seconds during loading.
Tagline cycles through the microcopy list from design system.
Background: warm cream with two soft blob shapes.

---

## Environment Variables to Add
ANTHROPIC_API_KEY=
Get from console.anthropic.com

---

## Conventions (in addition to Phase 1 conventions)
- All Claude API calls happen server-side only — never expose
  ANTHROPIC_API_KEY to the browser
- Use streaming responses for chat — never wait for full response
- All patient-facing pages follow DESIGN_SYSTEM.md exactly
- Doctor profile pages are publicly accessible
  (no login required to browse or demo)
- Demo sessions are created for both authed and unauthed users
  using a session token for anonymous users

## What NOT to Build in Phase 3
- No voice integration yet (Phase 4)
- No animated avatar (Phase 2 of product roadmap)
- No doctor dashboard beyond existing placeholder
- No editing of doctor profiles yet
- No payments or booking integration yet
- No email notifications yet

## Definition of Done for Phase 3
- [ ] buildDoctorSystemPrompt correctly pulls all onboarding
      fields and constructs a coherent system prompt
- [ ] Chat API route streams Claude responses in real time
- [ ] Demo sessions logged to demo_sessions table
- [ ] Landing page built with full design system
- [ ] Browse page shows published doctors with search and filter
- [ ] Doctor profile page displays all onboarding content
      and intro video
- [ ] Demo page chat works end to end — patient sends message,
      AI responds in character as the doctor
- [ ] Loading screen with rotating doctor sprites implemented
- [ ] Message limit of 20 enforced with graceful end state
- [ ] All pages follow DESIGN_SYSTEM.md
- [ ] ANTHROPIC_API_KEY never exposed to browser
- [ ] Code pushed to GitHub