# Prelude — Phase 3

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