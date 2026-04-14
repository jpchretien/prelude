# Prelude — CLAUDE.md (Phase 4)

## Context
Phases 1, 2, and 3 are complete:
- Auth with doctor and patient roles
- Doctor onboarding — multi-step form with video and document upload
- AI persona engine — Claude-powered chatbot that emulates the doctor
- Patient-facing UI — landing page, browse, doctor profile, demo chat
- Design system applied across all pages
- demo_sessions table logging all conversations

## Phase 4 Goals
Add voice to the demo experience:
1. Automatically clone the doctor's voice from their intro video
   when onboarding completes
2. Wire Vapi to handle real-time voice conversations using the
   cloned ElevenLabs voice and the existing Claude persona
3. Activate the microphone button on the demo page
4. Allow patients to switch between text and voice mode
5. Doctor always responds in voice when voice mode is active
6. Show voice cloning status on doctor dashboard

## Environment Variables
Already in .env.local:
ELEVENLABS_API_KEY=
NEXT_PUBLIC_VAPI_PUBLIC_KEY=
VAPI_API_KEY=

## Part 1 — Voice Cloning Pipeline

### Trigger
Voice cloning starts automatically when a doctor completes
onboarding and their intro video is confirmed uploaded to
Supabase Storage. Trigger this from the existing onboarding
submit handler immediately after the profile saves.

### Pipeline Steps

#### Step 1 — Extract Audio
Create a server-side utility at lib/voice/extractAudio.ts
- Download the doctor's intro video from Supabase Storage
  using the service role client
- Use FFmpeg via the fluent-ffmpeg npm package to extract
  audio as a .mp3 file
- Apply audio isolation/cleanup to improve voice quality
- Save the extracted audio temporarily to /tmp

#### Step 2 — Clone Voice on ElevenLabs
Create a server-side utility at lib/voice/cloneVoice.ts
- Upload the extracted .mp3 to ElevenLabs
  POST /v1/voices/add
- Name the voice: "Dr. [full_name] — Prelude"
- Description: "[specialty] at [clinic_name]"
- Store the returned voice_id in the doctor_profiles table
  in the elevenlabs_voice_id column (already exists in schema)
- Delete the temporary .mp3 from /tmp after successful upload
- Handle errors gracefully — if cloning fails, set a
  voice_cloning_status field to 'failed' and log the error

#### Step 3 — Create Vapi Assistant
Create a server-side utility at lib/voice/createVapiAssistant.ts
- After voice cloning succeeds, create a Vapi assistant
  using the Vapi API
- Configure the assistant with:
  - The cloned ElevenLabs voice_id
  - The doctor's system prompt from buildDoctorSystemPrompt
  - firstMessage: "Hello, I'm Dr. [last_name]. 
    It's great to meet you. What brings you in today?"
  - Model: claude-sonnet-4-6 via Vapi's Claude integration
  - endCallMessage: "It was wonderful speaking with you.
    If you'd like to book a real appointment, 
    just click the button below."
  - Max duration: 10 minutes
- Store the returned Vapi assistant_id in doctor_profiles

### Database Updates
Add these columns to doctor_profiles:
- voice_cloning_status (text: 'pending' | 'processing' | 
  'ready' | 'failed', default 'pending')
- vapi_assistant_id (text, nullable)

### API Route
Create app/api/voice/clone/route.ts
- POST endpoint that accepts { doctorId }
- Runs the full pipeline: extract audio → clone voice → 
  create Vapi assistant
- Updates voice_cloning_status at each step
- Called automatically from the onboarding submit handler
- Protected — only callable server-side with service role key

---

## Part 2 — Demo Page Voice Integration

### Mode Toggle
The demo page has two modes: Chat and Voice.
Default mode is Chat (existing text interface).
A toggle button switches between modes.
Toggle button: pill shape, Chat | Voice options,
active mode in coral, inactive in ghost style.

### Voice Mode UI
When patient switches to Voice mode:
- The chat bubble interface slides out with framer-motion
- A new centered voice interface fades in
- Center of screen: large circular doctor avatar (160px)
  with a soft pulsing ring animation in the specialty color
  when the AI is speaking
- Below avatar: doctor name in Lora and specialty badge
- Status text below: "Listening...", "Dr. [name] is speaking...",
  "Connected", "Connecting..."
- A single large microphone button at the bottom center:
  coral, circular, 64px, pulsing animation when active
- An end call button beside it: ghost style, red on hover
- Message counter still visible at top right
- The Vapi session transcript is saved to demo_sessions
  alongside text messages

### Chat Mode (existing)
Keep exactly as built in Phase 3.
When patient switches back to Chat from Voice:
- Voice interface slides out
- Chat interface slides back in
- Conversation history from voice session displays
  as bubbles in the chat interface

### Vapi Integration
Create a client-side hook at hooks/useVapiSession.ts
- Initializes Vapi using NEXT_PUBLIC_VAPI_PUBLIC_KEY
- Accepts doctorId and fetches the vapi_assistant_id
  from the doctor's profile
- Starts a Vapi session when patient enters Voice mode
- Handles these Vapi events:
  - call-start: update status to "Connected"
  - speech-start: show pulsing ring on avatar
  - speech-end: stop pulsing ring
  - message: append transcript to demo_sessions
  - call-end: show end state with booking CTA
  - error: show friendly error message

### Fallback
If voice_cloning_status is not 'ready':
- Keep the microphone button disabled
- Tooltip: "Voice demo coming soon for this doctor"
- Do not show the mode toggle at all

---

## Part 3 — Doctor Dashboard Voice Status

Update the /dashboard placeholder page with a real
voice status card showing:
- A colored status badge:
  - Pending: amber — "Your voice demo is being prepared"
  - Processing: teal with spinner — "Cloning your voice..."
  - Ready: sage green — "Your voice demo is live"
  - Failed: coral — "Voice setup failed — contact support"
- The card auto-refreshes every 30 seconds using polling
  until status changes to 'ready' or 'failed'
- When ready: show a preview button that lets the doctor
  hear their cloned voice say a sample sentence

---

## Security Notes
- ELEVENLABS_API_KEY and VAPI_API_KEY are server-side only
- NEXT_PUBLIC_VAPI_PUBLIC_KEY is safe for the browser
- Never expose doctor voice_id or assistant_id to other users
- Voice cloning API route requires service role authentication

## What NOT to Build in Phase 4
- No animated avatar yet (future phase)
- No doctor ability to re-record or update their voice yet
- No patient voice history or playback yet
- No billing or usage limits on voice sessions yet

## Definition of Done for Phase 4
- [ ] Voice cloning triggers automatically on onboarding submit
- [ ] elevenlabs_voice_id saves to doctor_profiles on success
- [ ] vapi_assistant_id saves to doctor_profiles on success
- [ ] voice_cloning_status updates correctly through pipeline
- [ ] Demo page shows Chat/Voice mode toggle when voice is ready
- [ ] Voice mode UI appears with pulsing avatar and mic button
- [ ] Vapi session starts successfully using cloned voice
- [ ] Patient can speak and hear Dr. Chen's cloned voice respond
- [ ] Switching between Chat and Voice modes works smoothly
- [ ] Voice transcript saves to demo_sessions
- [ ] Doctor dashboard shows correct voice status
- [ ] Code pushed to GitHub