# Prelude

**Let patients meet their doctor before the first appointment.**

Many patients put off care because walking in to see a stranger feels like a leap. Prelude lets doctors create an AI version of themselves, built from their own communication style, philosophy of care, and voice, so a hesitant patient can have a real conversation with them before ever booking a visit.

Built solo in two weeks in April 2026, spec-first with AI coding agents.

> Development is currently paused after completing most of the core build (Phases 1 to 4, with Phase 5 in progress).

## Screenshots

| Landing page | Find a doctor |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Find a doctor](docs/screenshots/find-a-doctor.png) |
| **Doctor profile** | **Chat with the doctor's AI persona** |
| ![Doctor profile](docs/screenshots/doctor-profile.png) | ![Chat](docs/screenshots/chat.png) |

## How it works

**For doctors:** A five-step onboarding flow captures what makes them who they are as a clinician: bedside manner, how they explain complex diagnoses, how they handle anxious patients, what a first visit looks like, and an intro video. Their credentials are verified against the national NPI registry.

**Behind the scenes:** Prelude turns those answers into an AI persona. The intro video's audio is extracted and used to clone the doctor's voice, which then powers a real-time voice assistant.

**For patients:** Patients browse published doctors and talk with each one by text or voice. The persona is bound by firm guardrails: it never diagnoses, prescribes, or gives medical advice. It exists only to help a patient feel what it's like to be cared for by that doctor.

## Architecture

| Layer | Tools |
|---|---|
| Framework | Next.js (App Router), TypeScript |
| UI | Tailwind CSS, shadcn/ui |
| Database, auth, storage | Supabase (Postgres, Auth, Storage) |
| Persona engine | Claude API |
| Voice cloning | ElevenLabs |
| Real-time voice conversations | Vapi |
| Audio processing | FFmpeg |

**Voice pipeline:** intro video, then signed-URL download from private storage, then FFmpeg audio extraction and filtering, then an ElevenLabs voice clone, then a Vapi voice assistant configured with the doctor's persona prompt.

**Security by design:**
- Row-level security on every table. Doctors can't read patient data, and patients can't see unpublished doctors.
- Private storage buckets, accessed only through short-lived signed URLs
- All service keys are server-side only
- Onboarding blocks any upload containing patient health information (PHI)

## How I built it: spec-first with coding agents

Before writing any code for a phase, I wrote a spec for it (the `CLAUDE*.md` files) covering scope, schema, security rules, what not to build yet, and a clear definition of done. Claude Code then built each phase against that spec. The specs, not the prompts, carried the intent: they told the agent what to build, what to leave alone, and how to know when it was finished.

| Phase | What was built |
|---|---|
| 1. Foundation | Two-role auth (doctor/patient), database schema, RLS, protected routes |
| 2. Doctor onboarding | Five-step form with validation, video and document uploads |
| 3. Persona engine | AI persona generation, chat API, demo session logging, landing page and design system |
| 4. Voice | Voice cloning pipeline and real-time voice conversations |
| 5. Trust and verification | NPI verification and an admin review flow (in progress) |

## Project structure

```
app/
  (auth)/          login and signup
  (doctor)/        onboarding and dashboard
  (patient)/       browse doctors and demo conversations
  admin/           verification review
  api/             chat, voice cloning, NPI verification, admin endpoints
lib/
  ai/              persona prompt construction
  voice/           ElevenLabs and Vapi integration
  supabase/        server and browser clients
supabase/migrations/   one migration per phase
scripts/               voice pipeline utilities
```

## Status

The project is paused, and its hosted services (Supabase, ElevenLabs, Vapi) are no longer active, so it can't be run as-is. Running it locally would require your own keys for each service in a `.env.local` file. The utility scripts in `scripts/` also expect a `TEST_DOCTOR_ID`.
