# Prelude Design System

This file is referenced by all phases from Phase 3 onward.
Claude Code must read this before building any patient-facing
or doctor-facing UI.

## The Feeling
Warm, alive, and human. A patient landing on Prelude should feel
welcomed, not processed. Think: a bright waiting room with natural
light and someone at the front desk who actually smiles. The
opposite of every cold, gray healthcare website that exists.
Inspired by the warmth of pediatric offices — the only medical
environment people actually feel comfortable in.

## Color Palette

### Primary — Coral Rose
Hex: #F4736A
Usage: Primary buttons, CTAs, active states, hero accents.
Warmth and care. Adjacent to heart health awareness red.

### Secondary — Teal
Hex: #3DBDB5
Usage: Secondary actions, links, progress indicators, icons.
Trust and calm. Associated with mental health and wellness awareness.

### Accent — Soft Lavender
Hex: #A78BCA
Usage: Tags, badges, specialty indicators, highlights.
Gentleness and approachability. Mental health awareness color.

### Accent — Warm Amber
Hex: #F9A842
Usage: Warnings, star ratings, warmth accents.
Optimism and energy.

### Accent — Sage Green
Hex: #72B89A
Usage: Success states, health indicators, nature accents.
Growth and healing.

### Background
Hex: #FDFAF6
Usage: Page background. Never pure white. Warm cream tone.

### Surface
Hex: #FFFFFF
Usage: Cards and elevated surfaces with warm shadow.

### Text Primary
Hex: #2D2D2D
Usage: All body text. Warm charcoal, never pure black.

### Text Secondary
Hex: #6B6B6B with a warm tint
Usage: Subtitles, captions, placeholder text.

## Typography

### Fonts
Load both via Google Fonts.
- Display & H1: Lora (serif) — warmth and humanity
- All other text: Plus Jakarta Sans — friendly, modern, readable

### Scale
- Display: 48px, Lora, used for hero headlines only
- H1: 36px, Lora
- H2: 28px, Plus Jakarta Sans, semibold
- H3: 20px, Plus Jakarta Sans, semibold
- Body: 16px, Plus Jakarta Sans, regular
- Small: 14px, Plus Jakarta Sans
- Label: 12px, Plus Jakarta Sans, uppercase, letter-spacing 0.08em

## Shape Language
- Page cards: border-radius 20px
- Buttons: border-radius 12px (pill-shaped for primary)
- Inputs: border-radius 10px
- Avatars: fully circular
- No sharp corners anywhere on patient-facing pages

## Shadow System
Shadows are colored, not gray. Each element casts a shadow
tinted with its own color at reduced opacity. This makes the
interface feel alive rather than flat.

- Card shadow: 0 8px 32px rgba(244, 115, 106, 0.12)
- Button shadow (coral): 0 4px 16px rgba(244, 115, 106, 0.25)
- Button shadow (teal): 0 4px 16px rgba(61, 189, 181, 0.25)
- Elevated modal: 0 16px 48px rgba(45, 45, 45, 0.10)
- Hover lift: translateY(-4px) with shadow deepening

## Gradient System
Subtle, same-family transitions only. Never jarring.
- Hero gradient: coral #F4736A → warm amber #F9A842
- Teal gradient: teal #3DBDB5 → sage #72B89A
- Lavender gradient: lavender #A78BCA → teal #3DBDB5
- Apply to: hero sections, primary CTA buttons, specialty badges
- Plain content areas stay clean with no gradient

## Component Patterns

### Buttons
- Primary: pill-shaped, coral gradient, white text, coral shadow
- Secondary: ghost style, teal border, teal text, no fill
- Disabled: 40% opacity, no shadow
- Hover: lift 2px, shadow deepens

### Cards
- Background: white with warm shadow
- Border radius: 20px
- Hover: lift 4px, shadow deepens smoothly
- Padding: 24px minimum

### Inputs
- Fill: warm cream #FDFAF6
- Border: 1.5px solid #E8E0D5 default
- Focus border: accent color with soft glow
- Border radius: 10px
- Character count displays in accent color as user types

### Navigation
- Background: warm cream #FDFAF6
- Subtle bottom shadow to lift off page
- Logo left, navigation center, CTA button right
- CTA button: coral, pill-shaped

### Toasts & Notifications
- Success: sage green background, white text
- Error: coral background, white text
- Info: teal background, white text
- Warning: amber background, dark text
- All: rounded 12px, soft shadow, slide-in animation

### Specialty Color Mapping
Each medical specialty gets its own accent color for badges
and doctor cards:
- Cardiology: Coral #F4736A
- Oncology: Lavender #A78BCA
- Psychiatry: Teal #3DBDB5
- Pediatrics: Warm Amber #F9A842
- Internal Medicine: Sage Green #72B89A
- Family Medicine: Coral Rose (lighter) #F9A09A
- Orthopedics: Warm Amber (deeper) #E8903A
- Neurology: Deep Lavender #8B6BB5
- Dermatology: Soft Peach #F7B8A2
- Other: Teal #3DBDB5

## Imagery Direction
- Doctor photos: warm, bright environments. Smiling, approachable.
  Not white coats against white walls.
- Placeholder avatars: warm illustrated style, not silhouettes.
  Use specialty color as avatar background.
- Background shapes: soft organic blobs in muted palette colors.
  Never geometric or clinical.
- Background patterns: subtle repeating medical icons
  (stethoscopes, hearts, leaves, plus signs) at 4-6% opacity.
  Adds texture without noise.

## Iconography
- Library: Lucide React, rounded style only
- Weight: consistent throughout, never mix filled and outline
- Color: always matches the nearest palette color, never pure black

## Loading Screen — Doctor Sprites
This is Prelude's signature moment. No spinners, ever.

A soft illustrated doctor sprite appears centered on a warm
cream background. Sprites rotate through specialties as loading
progresses. Each sprite:
- Is a friendly, slightly stylized illustration
  (warmer than flat, less literal than photorealistic)
- Has a gentle idle breathing/bob animation
- Is tinted with their specialty color
- Is accompanied by a soft rotating tagline below:
  "Finding your perfect match..."
  "Getting your demo ready..."
  "Almost there..."
  "Meeting your doctor..."

Sprite specialties to cycle through:
Cardiologist → Pediatrician → Psychiatrist → Oncologist → 
Family Doctor

Implement as SVG illustrations with CSS animation.
Background during loading: warm cream with soft blob shapes.

## Microcopy Tone
Every label, placeholder, and empty state must feel like
a person wrote it.

Examples:
- "No results" → "We couldn't find anyone matching that —
  try broadening your search"
- "Upload video" → "Record a quick intro — patients love
  seeing your face"
- "Error" → "Something went wrong on our end —
  let's try that again"
- "Loading" → "Getting your demo ready..."
- "Sign up" → "Find your doctor"
- "Submit" → "Let's go"

## What to Never Do
- No pure black (#000000) anywhere
- No pure white backgrounds — always warm cream
- No sharp corners on patient-facing elements
- No gray spinner loading states
- No cold blue tones (clinical associations)
- No all-caps body text
- No generic placeholder text like "Enter your name here"
- No flat, shadowless cards