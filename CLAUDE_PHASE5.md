## Instructions for Claude Code
Do NOT attempt to build all tracks at once. Work through
one track at a time in the exact order listed. After
completing each track, stop and wait for confirmation
before proceeding to the next one.

When starting a track, announce which track you are
beginning and what you plan to do before writing any code.
When finishing a track, summarize what was built and
explicitly ask: "Track X is complete. Ready to move to
Track Y?"

Do not begin Track 2 until Track 1 is confirmed working.
Do not begin Track 3 until Track 2 is confirmed working.
And so on.

Within each track, break the work into the smallest
logical steps possible and commit after each one is
verified working. Never make changes to multiple
unrelated files in a single edit.

# Prelude — CLAUDE.md (Phase 5)

## Context
Phases 1-4 are complete:
- Auth, onboarding, database, RLS
- Multi-step doctor onboarding with video upload and in-browser recording
- AI persona engine with streaming chat
- Voice cloning pipeline (ElevenLabs + Vapi)
- Patient-facing UI: landing, browse, profile, demo pages
- Design system applied across all pages
- Voice mode with pulsing avatar transition
- Inactivity timeout in voice mode

## Phase 5 Goals
Five parallel tracks — complete them in order.

---

## Track 1 — Bug Fixes (Do First)

### 1. Browse page card navigation
Clicking a doctor card should go to /patient/doctor/[id].
Only the Start Demo button should go to /demo/[id].
Fix the nested anchor tag error in BrowseClient.tsx —
remove the outer Link wrapper, use router.push() on card
click with e.stopPropagation() on the Start Demo button.

### 2. Voice mode profile photo
The doctor's profile photo is not loading in voice mode —
showing initials placeholder instead. Fix by passing the
signed photo URL correctly into the voice mode component.
The same signed URL used in the sidebar should be passed
via props to the voice mode avatar.

### 3. Voice mode transition
Current transition is too fast and loses the sidebar
context. Rebuild per the "sun across the sky" spec:
- Everything fades out over 600ms except the avatar,
  Chat/Voice toggle, and message counter
- Avatar glides slowly from sidebar to center over 1200ms
  using framer-motion layoutId
- ease: 'easeInOut', duration: 1.2, no spring physics
- Elements fade in sequentially below with 150ms stagger
- Reverse on switching back to chat

---

## Track 2 — Professional Verification

### The Problem
Nothing currently prevents fake profiles, competitors
researching the product, or bad actors from creating
doctor accounts. This needs to be addressed before
any real doctors are onboarded.

### Verification Flow
Add a verification step at the END of doctor onboarding,
after Step 5 submission. The profile saves but
is_published stays false and a new field
verification_status is set to 'pending'.

Add verification_status to doctor_profiles:
- 'pending' (default after onboarding)
- 'in_review'
- 'verified'
- 'rejected'

### Verification Methods
Implement two methods:

Method 1 — NPI Number Verification (US doctors)
Every licensed US physician has an NPI (National Provider
Identifier). Add an NPI number field to Step 1.
On submission, verify it against the NPI Registry public
API (https://npiregistry.cms.hhs.gov/api) — check that
the name and specialty match what the doctor entered.
If verified, set verification_status to 'verified'
automatically and is_published to true.

Method 2 — Manual Review (fallback)
For non-US doctors or failed NPI checks, flag for manual
review. Set verification_status to 'in_review'.
Add a simple internal admin page at /admin/verification
(protected by a hardcoded admin email check for now)
that shows pending profiles with their submitted info
and approve/reject buttons.

### Doctor Dashboard Status
Show verification_status on the doctor dashboard with
clear messaging:
- Pending: "Your profile is being verified"
- In Review: "Our team is reviewing your credentials.
  This usually takes 1-2 business days."
- Verified: sage green badge — "Verified Professional"
- Rejected: "We couldn't verify your credentials.
  Please contact support."

### Verified Badge
Show a small verified checkmark badge on doctor cards
in the browse page and on their profile page.
Only verified doctors appear in browse results.

---

## Track 3 — Specialty-Specific Onboarding

### Architecture
When a doctor selects their specialty in Step 1,
the form dynamically loads a specialty-specific
question set for Steps 2 and 3, and specialty-specific
video prompts for Step 4.

Add a specialty_track column to doctor_profiles:
'general_medical' | 'mental_health' | 'surgical' |
'other_professional'

### General Medical Track (default)
Keep existing onboarding questions as is.

Video prompts:
- Introduce yourself and your practice
- Describe a typical first appointment
- What do you want new patients to know about
  your approach
- What makes your practice different

### Mental Health Track
Triggers for: Psychiatry, Psychology, Therapy,
Counseling, Social Work

Additional Step 2 questions:
- What is your primary therapeutic orientation?
  (CBT, psychodynamic, DBT, EMDR, humanistic, other)
- How do you approach the first session with a new
  patient — what does that hour look like?
- How do you handle a patient who is resistant to
  or skeptical of therapy?
- What is your philosophy on medication in
  conjunction with therapy?
- How do you approach cultural differences between
  yourself and your patients?
- How do you handle crisis situations or between-
  session contact?
- What populations do you specialize in or have
  the most experience working with?
- What does progress look like in your practice —
  how do you and your patient know things are working?

Video prompts for mental health:
- Introduce yourself without clinical jargon
- Describe your therapeutic style as if explaining
  it to someone who has never been to therapy
- What would you say to someone who is nervous about
  starting therapy for the first time
- What do you want patients to know about what
  therapy with you actually feels like day to day
- Address one common misconception about therapy
  that you encounter often

Mental health disclaimer on demo page:
Show a warm, prominent notice before the demo starts:
"This is an AI demo designed to help you get a sense
of [name]'s approach and communication style. It is
not a therapy session and cannot replace one. If you
are in crisis, please contact the 988 Suicide and
Crisis Lifeline."

### Surgical Track
Triggers for: Plastic Surgery, Orthopedics,
Neurosurgery, Cardiothoracic Surgery

Additional Step 2 questions:
- How do you walk a patient through what to expect
  before, during, and after a procedure?
- How do you handle a patient who has unrealistic
  expectations about outcomes?
- What does your consultation process look like
  before any procedure is scheduled?
- How do you approach informed consent conversations?

Video prompts for surgical:
- Introduce yourself and your specialty
- Walk a prospective patient through what your
  consultation process looks like
- What do you want patients to know about recovery
  that they often don't expect
- Address the most common fear patients have before
  a procedure in your specialty

---

## Track 4 — Scheduling Integration

### Overview
Add the ability for patients to book a real Zoom
or in-person appointment directly from a doctor's
Prelude profile. This is the conversion moment —
capture it while trust is warm.

### Doctor Setup
Add a scheduling step to doctor onboarding (new Step 5,
push current Step 5 to Step 6):
- Calendly URL (optional) — paste your Calendly link
- Direct booking URL (optional) — any other booking
  link (Zocdoc, Jane App, practice website, etc.)
- In-person address (optional)
- Telehealth available (boolean toggle)
- In-person available (boolean toggle)

Add these columns to doctor_profiles:
- calendly_url (text, nullable)
- booking_url (text, nullable)
- office_address (text, nullable)
- offers_telehealth (boolean, default false)
- offers_in_person (boolean, default false)

### Patient-Facing Booking
On the doctor profile page, below the Start Demo CTA,
add a booking section:
- "Book a real appointment" heading
- If calendly_url exists: embed Calendly inline using
  their embed widget
- If booking_url exists: show a coral CTA button
  "Book on [platform]" that opens in a new tab
- Show telehealth and in-person availability badges

On the demo page end state (after 20 messages or
inactivity timeout), make the booking CTA prominent:
"Ready to meet Dr. [name] for real?"
Two buttons: "Book a Zoom call" and "Book in person"
(show only the options the doctor has enabled)

### Mental Health Scheduling Note
For mental health professionals, add a warm note
above the booking options:
"Taking this step is something to be proud of.
Dr. [name] offers a free 15-minute consultation
call — no commitment required."
(Only show if the doctor has indicated they offer
a free consultation — add that as a boolean field)

---

## Track 5 — Preloaded FAQs

### Overview
Give each doctor the ability to pre-answer common
questions that appear as suggested prompts at the
start of a patient's demo session.

### Doctor Setup
Add Step 3.5 to onboarding (between patient
interaction examples and media uploads):
"Preloaded Questions"
- Up to 5 common questions patients ask you
- For each question, write your answer
- These will appear as suggested conversation
  starters for patients

Add to doctor_profiles:
- faq_items (jsonb) — array of {question, answer}

### Patient-Facing
At the start of a demo session before the patient
types anything, show 3-4 suggested question pills
below the input bar:
"What's your approach with anxious patients?"
"What does a first appointment look like?"
"Do you offer telehealth?"
Clicking a pill sends that question automatically.
The AI responds using the doctor's pre-written answer
as additional context in the system prompt.

---

## Track 6 — Patient Onboarding Improvements

### Current State
Patient signup only collects name, email, and password.

### Additions
After signup, route patients through a brief (3 step)
onboarding flow before hitting the browse page:

Step 1 — What brings you to Prelude?
Multi-select options:
- I want to find a new doctor
- I've had bad experiences with doctors before
- I'm nervous about a specific type of appointment
- I want to find a therapist
- I'm looking for a specialist
- I'm exploring my options

Step 2 — What matters most to you in a provider?
Multi-select options:
- Clear communication
- Cultural sensitivity
- Experience with my specific condition
- Telehealth availability
- In-person appointments
- Accepting new patients
- A specific location

Step 3 — Location
City and state text input so browse results can
eventually be filtered by proximity.

Save responses to patient_profiles table.
Use them to personalize the browse page — surface
doctors that match their stated preferences.

Add to patient_profiles:
- visit_reasons (text[], nullable)
- provider_preferences (text[], nullable)
- city_state (text, nullable)

---

## Updated Phase Roadmap

Phase 5 — This document (bugs, verification,
specialty tracks, scheduling, FAQs, patient onboarding)

Phase 6 — Doctor Dashboard
Profile analytics, edit profile, re-record voice,
published/unpublished toggle, verification status.

Phase 7 — Patient Accounts
Saved doctors, demo history, professional network,
recommendations based on past demos.

Phase 8 — Legal & Compliance
Terms and conditions, privacy policy, voice recording
consent modal (patients agree to usage for training),
HIPAA considerations, data retention policy.

Phase 9 — Deployment
Vercel deployment, prelude.studio custom domain,
production Supabase config, environment variables,
Supabase auth email templates, error monitoring
with Sentry, performance optimization.

Phase 10 — Launch Preparation
Waitlist flow, beta invite system, onboarding emails,
first doctor acquisition strategy, analytics setup
with Posthog or Mixpanel, press kit.

---

## Definition of Done for Phase 5
- [ ] Browse card navigates to profile, not demo
- [ ] Voice mode photo displays correctly
- [ ] Voice transition animation is slow and smooth
- [ ] NPI verification working for US doctors
- [ ] Verified badge showing on verified profiles
- [ ] Admin verification page built
- [ ] Mental health specialty track live with
      expanded questions and video prompts
- [ ] Surgical specialty track live
- [ ] Calendly embed working on doctor profiles
- [ ] Booking CTA appears on demo end state
- [ ] FAQ preloaded questions showing as pills
      at demo start
- [ ] Patient onboarding 3-step flow complete
- [ ] All changes pushed to GitHub