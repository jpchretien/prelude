'use client'

import { useState, useRef, useCallback } from 'react'
import ReactCrop, { centerCrop, makeAspectCrop, type Crop, type PixelCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CheckCircle2, Video, FileText, AlertTriangle, User, MessageSquare, Stethoscope, UploadCloud, ClipboardCheck, ShieldAlert } from 'lucide-react'
import Navbar from '@/components/prelude/Navbar'

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormData {
  fullName: string
  pronouns: string
  customPronouns: string
  specialty: string
  otherSpecialty: string
  clinicName: string
  location: string
  yearsInPractice: string
  npiNumber: string
  photoUrl: string | null
  bedsideManner: string
  explainsComplexConcepts: string
  handlesPatientAnxiety: string
  patientInvolvementPhilosophy: string
  typicalFirstAppointment: string
  hesitantPatientExample: string
  patientDepartureFeeling: string
  introVideoUrl: string | null
  additionalDocumentUrls: string[]
  confirmNoPHI: boolean
  confirmConsent: boolean
  confirmAIUse: boolean
}

interface Props {
  userId: string
  initialFullName: string
}

const PRONOUNS = ['He/Him', 'She/Her', 'They/Them', 'Prefer not to say', 'Custom']

const SPECIALTIES = [
  'Cardiology', 'Dermatology', 'Family Medicine', 'Internal Medicine',
  'Neurology', 'Oncology', 'Orthopedics', 'Pediatrics', 'Psychiatry', 'Other',
]

const TOTAL_STEPS = 5
const MIN_CHARS = 100
const MAX_CHARS = 1000

// ─── Shared styles ─────────────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
  background: '#FDFAF6',
  borderWidth: '1.5px',
  borderStyle: 'solid',
  borderColor: '#E8E0D5',
  borderRadius: '10px',
  padding: '10px 14px',
  fontSize: '0.9rem',
  color: '#2D2D2D',
  outline: 'none',
  width: '100%',
  fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif',
  transition: 'border-color 200ms ease, box-shadow 200ms ease',
}

const textareaStyle: React.CSSProperties = {
  ...inputStyle,
  resize: 'vertical' as const,
  minHeight: '130px',
  lineHeight: '1.6',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase' as const,
  color: '#6B6B6B',
  marginBottom: '6px',
  fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif',
}

const promptStyle: React.CSSProperties = {
  fontSize: '0.875rem',
  color: '#6B6B6B',
  marginBottom: '8px',
  lineHeight: '1.55',
  fontStyle: 'italic',
  fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif',
}

// ─── Character count ──────────────────────────────────────────────────────────

function CharCount({ value, min = MIN_CHARS, max = MAX_CHARS }: { value: string; min?: number; max?: number }) {
  const len = value.length
  const tooShort = len > 0 && len < min
  const tooLong = len > max
  const color = tooLong ? '#F4736A' : tooShort ? '#F9A842' : len >= min ? '#3DBDB5' : '#B0A89E'
  return (
    <p style={{ fontSize: '12px', marginTop: '4px', color, fontFamily: 'var(--font-plus-jakarta)' }}>
      {len}/{max}{len < min && len > 0 ? ` — ${min - len} more to go` : ''}
    </p>
  )
}

// ─── Focusable input ──────────────────────────────────────────────────────────

function StyledInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [focused, setFocused] = useState(false)
  return (
    <input
      {...props}
      style={{
        ...inputStyle,
        ...(focused ? { borderColor: '#F4736A', boxShadow: '0 0 0 3px rgba(244,115,106,0.15)' } : {}),
        ...props.style,
      }}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e) }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e) }}
    />
  )
}

// ─── Focusable textarea ───────────────────────────────────────────────────────

function StyledTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const [focused, setFocused] = useState(false)
  return (
    <textarea
      {...props}
      style={{
        ...textareaStyle,
        ...(focused ? { borderColor: '#F4736A', boxShadow: '0 0 0 3px rgba(244,115,106,0.15)' } : {}),
        ...props.style,
      }}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e) }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e) }}
    />
  )
}

// ─── Long textarea field ──────────────────────────────────────────────────────

function LongTextarea({
  id, label, prompt, value, onChange,
}: {
  id: string; label: string; prompt: string; value: string; onChange: (v: string) => void
}) {
  return (
    <div style={{ marginBottom: '24px' }}>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      <p style={promptStyle}>{prompt}</p>
      <StyledTextarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={MAX_CHARS}
        placeholder="Share your perspective — patients read every word…"
        rows={5}
      />
      <CharCount value={value} />
    </div>
  )
}

// ─── Primary button ───────────────────────────────────────────────────────────

function PrimaryBtn({
  children, onClick, disabled, type = 'button',
}: {
  children: React.ReactNode; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit'
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? 'rgba(244,115,106,0.35)' : 'linear-gradient(135deg, #F4736A, #F9A842)',
        borderRadius: '999px',
        boxShadow: disabled ? 'none' : hovered ? '0 6px 20px rgba(244,115,106,0.4)' : '0 4px 16px rgba(244,115,106,0.25)',
        color: '#FFFFFF',
        border: 'none',
        fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif',
        fontWeight: 600,
        fontSize: '0.9rem',
        padding: '11px 28px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transform: !disabled && hovered ? 'translateY(-2px)' : 'none',
        transition: 'transform 200ms ease, box-shadow 200ms ease, background 200ms ease',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </button>
  )
}

// ─── Ghost button ─────────────────────────────────────────────────────────────

function GhostBtn({
  children, onClick, disabled,
}: {
  children: React.ReactNode; onClick?: () => void; disabled?: boolean
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        background: 'transparent',
        borderRadius: '999px',
        border: `1.5px solid ${disabled ? '#B0A89E' : '#3DBDB5'}`,
        color: disabled ? '#B0A89E' : '#3DBDB5',
        fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif',
        fontWeight: 600,
        fontSize: '0.9rem',
        padding: '11px 28px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: !disabled && hovered ? '0 4px 16px rgba(61,189,181,0.2)' : 'none',
        transform: !disabled && hovered ? 'translateY(-2px)' : 'none',
        transition: 'transform 200ms ease, box-shadow 200ms ease',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </button>
  )
}

// ─── Upload button ────────────────────────────────────────────────────────────

function UploadBtn({
  children, onClick, disabled,
}: {
  children: React.ReactNode; onClick?: () => void; disabled?: boolean
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        width: '100%',
        background: hovered && !disabled ? '#F5F0EA' : '#FDFAF6',
        borderRadius: '12px',
        border: `1.5px dashed ${disabled ? '#D4CCC3' : '#C4B9AD'}`,
        color: '#6B6B6B',
        fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif',
        fontWeight: 500,
        fontSize: '0.875rem',
        padding: '14px 20px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background 200ms ease, border-color 200ms ease',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </button>
  )
}

// ─── Step icons ───────────────────────────────────────────────────────────────

const STEP_ICONS = [User, MessageSquare, Stethoscope, Video, ClipboardCheck]

const stepTitles = [
  'About You',
  'Your Communication Style',
  'Patient Interaction Stories',
  'Your Introduction Video',
  'Review & Submit',
]

const stepDescriptions = [
  'Let\'s start with the basics — your practice, your specialty, your name.',
  'How do you make patients feel heard? Tell us in your own words.',
  'Real stories from your practice that show who you are as a doctor.',
  'Record a quick intro — this is how patients will first get to know you.',
  'Everything looks good. Read it over, check the boxes, and you\'re done.',
]

// ─── Main component ───────────────────────────────────────────────────────────

export default function OnboardingForm({ userId, initialFullName }: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState<FormData>({
    fullName: initialFullName,
    pronouns: '',
    customPronouns: '',
    specialty: '',
    otherSpecialty: '',
    clinicName: '',
    location: '',
    yearsInPractice: '',
    npiNumber: '',
    photoUrl: null,
    bedsideManner: '',
    explainsComplexConcepts: '',
    handlesPatientAnxiety: '',
    patientInvolvementPhilosophy: '',
    typicalFirstAppointment: '',
    hesitantPatientExample: '',
    patientDepartureFeeling: '',
    introVideoUrl: null,
    additionalDocumentUrls: [],
    confirmNoPHI: false,
    confirmConsent: false,
    confirmAIUse: false,
  })

  const [photoUploading, setPhotoUploading] = useState(false)
  const [photoFilename, setPhotoFilename] = useState<string | null>(null)
  const [cropImgSrc, setCropImgSrc] = useState<string>('')
  const [crop, setCrop] = useState<Crop>()
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>()
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState<string | null>(null)
  const cropImgRef = useRef<HTMLImageElement>(null)

  const [videoUploading, setVideoUploading] = useState(false)
  const [videoProgress, setVideoProgress] = useState(0)
  const [videoFilename, setVideoFilename] = useState<string | null>(null)
  const [docUploading, setDocUploading] = useState(false)
  const [docFilenames, setDocFilenames] = useState<string[]>([])

  const videoInputRef = useRef<HTMLInputElement>(null)
  const docInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function isTextValid(s: string) {
    return s.trim().length >= MIN_CHARS && s.trim().length <= MAX_CHARS
  }

  function canAdvance(): boolean {
    switch (step) {
      case 1:
        return (
          form.fullName.trim().length > 0 &&
          form.pronouns.length > 0 &&
          (form.pronouns !== 'Custom' || form.customPronouns.trim().length > 0) &&
          form.specialty.length > 0 &&
          (form.specialty !== 'Other' || form.otherSpecialty.trim().length > 0) &&
          form.clinicName.trim().length > 0 &&
          form.location.trim().length > 0 &&
          form.yearsInPractice.trim().length > 0 &&
          !isNaN(Number(form.yearsInPractice))
        )
      case 2:
        return (
          isTextValid(form.bedsideManner) &&
          isTextValid(form.explainsComplexConcepts) &&
          isTextValid(form.handlesPatientAnxiety) &&
          isTextValid(form.patientInvolvementPhilosophy)
        )
      case 3:
        return (
          isTextValid(form.typicalFirstAppointment) &&
          isTextValid(form.hesitantPatientExample) &&
          isTextValid(form.patientDepartureFeeling)
        )
      case 4:
        return form.introVideoUrl !== null
      case 5:
        return form.confirmNoPHI && form.confirmConsent && form.confirmAIUse
      default:
        return false
    }
  }

  // ─── File uploads ─────────────────────────────────────────────────────────

  async function uploadFile(file: File, path: string): Promise<string> {
    const { data, error } = await supabase.storage
      .from('doctor-media')
      .upload(path, file, { upsert: true })
    if (error) throw new Error(error.message)
    const { data: urlData } = supabase.storage.from('doctor-media').getPublicUrl(data.path)
    return urlData.publicUrl
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) { setError('Photo must be a JPEG, PNG, or WebP image.'); return }
    if (file.size > 5 * 1024 * 1024) { setError('Photo must be under 5 MB.'); return }
    setError(null)
    setPhotoFilename(file.name)
    setCrop(undefined); setCompletedCrop(undefined); setCroppedPreviewUrl(null); set('photoUrl', null)
    const reader = new FileReader()
    reader.onload = () => setCropImgSrc(reader.result as string)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  function onCropImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget
    setCrop(centerCrop(makeAspectCrop({ unit: '%', width: 90 }, 1, width, height), width, height))
  }

  async function getCroppedBlob(image: HTMLImageElement, pixelCrop: PixelCrop): Promise<Blob> {
    const canvas = document.createElement('canvas')
    const scaleX = image.naturalWidth / image.width
    const scaleY = image.naturalHeight / image.height
    canvas.width = pixelCrop.width; canvas.height = pixelCrop.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(image, pixelCrop.x * scaleX, pixelCrop.y * scaleY, pixelCrop.width * scaleX, pixelCrop.height * scaleY, 0, 0, pixelCrop.width, pixelCrop.height)
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Canvas produced no output.'))), 'image/jpeg', 0.92)
    })
  }

  const handleCropConfirm = useCallback(async () => {
    if (!cropImgRef.current || !completedCrop) return
    setPhotoUploading(true); setError(null)
    try {
      const blob = await getCroppedBlob(cropImgRef.current, completedCrop)
      setCroppedPreviewUrl(URL.createObjectURL(blob))
      const filename = `${photoFilename ?? 'photo'}-cropped.jpg`
      const path = `${userId}/photo/${filename}`
      const { data, error: uploadError } = await supabase.storage.from('doctor-media').upload(path, blob, { upsert: true, contentType: 'image/jpeg' })
      if (uploadError) throw new Error(uploadError.message)
      const { data: urlData } = supabase.storage.from('doctor-media').getPublicUrl(data.path)
      set('photoUrl', urlData.publicUrl); setCropImgSrc('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.'); setCroppedPreviewUrl(null)
    } finally { setPhotoUploading(false) }
  }, [completedCrop, photoFilename, userId])

  async function handleVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const allowed = ['video/mp4', 'video/quicktime', 'video/webm']
    if (!allowed.includes(file.type)) { setError('Video must be MP4, MOV, or WebM.'); return }
    if (file.size > 500 * 1024 * 1024) { setError('Video must be under 500 MB.'); return }
    setVideoUploading(true); setVideoProgress(0); setError(null)
    try {
      const path = `${userId}/video/${file.name}`
      const progressInterval = setInterval(() => setVideoProgress((p) => Math.min(p + 10, 90)), 300)
      const url = await uploadFile(file, path)
      clearInterval(progressInterval); setVideoProgress(100)
      set('introVideoUrl', url); setVideoFilename(file.name)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video upload failed.')
    } finally { setVideoUploading(false) }
  }

  async function handleDocumentChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    const remaining = 3 - form.additionalDocumentUrls.length
    if (files.length > remaining) { setError(`You can only upload ${remaining} more document(s).`); return }
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    for (const file of files) {
      if (!allowed.includes(file.type)) { setError('Documents must be PDF or DOCX.'); return }
      if (file.size > 10 * 1024 * 1024) { setError(`"${file.name}" exceeds the 10 MB limit.`); return }
    }
    setDocUploading(true); setError(null)
    try {
      const urls: string[] = []; const names: string[] = []
      for (const file of files) {
        const path = `${userId}/documents/${file.name}`
        const url = await uploadFile(file, path)
        urls.push(url); names.push(file.name)
      }
      set('additionalDocumentUrls', [...form.additionalDocumentUrls, ...urls])
      setDocFilenames((prev) => [...prev, ...names])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document upload failed.')
    } finally { setDocUploading(false); if (docInputRef.current) docInputRef.current.value = '' }
  }

  // ─── Submit ───────────────────────────────────────────────────────────────

  async function handleSubmit() {
    setSubmitting(true); setError(null)
    const profileData = {
      user_id: userId,
      specialty: form.specialty === 'Other' ? form.otherSpecialty : form.specialty,
      clinic_name: form.clinicName,
      location: form.location,
      years_in_practice: Number(form.yearsInPractice),
      photo_url: form.photoUrl,
      bedside_manner: form.bedsideManner,
      explains_complex_concepts: form.explainsComplexConcepts,
      handles_patient_anxiety: form.handlesPatientAnxiety,
      patient_involvement_philosophy: form.patientInvolvementPhilosophy,
      typical_first_appointment: form.typicalFirstAppointment,
      hesitant_patient_example: form.hesitantPatientExample,
      patient_departure_feeling: form.patientDepartureFeeling,
      intro_video_url: form.introVideoUrl,
      additional_document_urls: form.additionalDocumentUrls,
      npi_number: form.npiNumber.trim() || null,
      verification_status: 'pending',
      is_published: false,
      onboarding_completed: true,
      onboarding_completed_at: new Date().toISOString(),
    }
    const { data: existing } = await supabase.from('doctor_profiles').select('id').eq('user_id', userId).maybeSingle()
    const { error: saveError } = existing
      ? await supabase.from('doctor_profiles').update(profileData).eq('user_id', userId)
      : await supabase.from('doctor_profiles').insert(profileData)
    if (saveError) { setError(saveError.message); setSubmitting(false); return }
    await supabase.from('profiles').update({ full_name: form.fullName }).eq('id', userId)

    // Resolve the doctor profile ID (needed to trigger voice cloning)
    const doctorId = existing?.id ?? (
      await supabase.from('doctor_profiles').select('id').eq('user_id', userId).single()
    ).data?.id

    // Trigger voice cloning pipeline — fire and forget, status tracked via dashboard
    if (doctorId && form.introVideoUrl) {
      fetch('/api/voice/clone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorId }),
      }).catch(() => {})
    }

    // Trigger NPI verification — fire and forget, sets verification_status + is_published if matched
    if (doctorId) {
      fetch('/api/verify-npi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorId }),
      }).catch(() => {})
    }

    router.push('/dashboard')
  }

  // ─── Step renders ──────────────────────────────────────────────────────────

  function renderStep1() {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label htmlFor="fullName" style={labelStyle}>Full name</label>
          <StyledInput
            id="fullName"
            value={form.fullName}
            onChange={(e) => set('fullName', e.target.value)}
            placeholder="Dr. Jane Smith"
          />
        </div>

        <div>
          <label htmlFor="pronouns" style={labelStyle}>Pronouns</label>
          <Select value={form.pronouns} onValueChange={(v) => { set('pronouns', v ?? ''); if (v !== 'Custom') set('customPronouns', '') }}>
            <SelectTrigger id="pronouns" style={{ ...inputStyle, height: 'auto', display: 'flex', alignItems: 'center' }}>
              <SelectValue placeholder="Select your pronouns" />
            </SelectTrigger>
            <SelectContent>
              {PRONOUNS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
          {form.pronouns === 'Custom' && (
            <div style={{ marginTop: '8px' }}>
              <StyledInput
                id="customPronouns"
                value={form.customPronouns}
                onChange={(e) => set('customPronouns', e.target.value)}
                placeholder="e.g. Ze/Zir"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="specialty" style={labelStyle}>Medical specialty</label>
          <Select value={form.specialty} onValueChange={(v) => { set('specialty', v ?? ''); if (v !== 'Other') set('otherSpecialty', '') }}>
            <SelectTrigger id="specialty" style={{ ...inputStyle, height: 'auto', display: 'flex', alignItems: 'center' }}>
              <SelectValue placeholder="Choose your specialty" />
            </SelectTrigger>
            <SelectContent>
              {SPECIALTIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          {form.specialty === 'Other' && (
            <div style={{ marginTop: '8px' }}>
              <StyledInput
                id="otherSpecialty"
                value={form.otherSpecialty}
                onChange={(e) => set('otherSpecialty', e.target.value)}
                placeholder="What's your specialty?"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="clinicName" style={labelStyle}>Clinic or hospital</label>
          <StyledInput
            id="clinicName"
            value={form.clinicName}
            onChange={(e) => set('clinicName', e.target.value)}
            placeholder="City Medical Center"
          />
        </div>

        <div>
          <label htmlFor="location" style={labelStyle}>City and state</label>
          <StyledInput
            id="location"
            value={form.location}
            onChange={(e) => set('location', e.target.value)}
            placeholder="San Francisco, CA"
          />
        </div>

        <div>
          <label htmlFor="years" style={labelStyle}>Years in practice</label>
          <StyledInput
            id="years"
            type="number"
            min={0}
            max={60}
            value={form.yearsInPractice}
            onChange={(e) => set('yearsInPractice', e.target.value)}
            placeholder="12"
            style={{ maxWidth: '120px' }}
          />
        </div>

        <div>
          <label htmlFor="npiNumber" style={labelStyle}>
            NPI number <span style={{ color: '#B0A89E', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(US doctors — optional but speeds up verification)</span>
          </label>
          <p style={promptStyle}>Your 10-digit National Provider Identifier. We&apos;ll verify it against the public NPI Registry to automatically approve your profile.</p>
          <StyledInput
            id="npiNumber"
            value={form.npiNumber}
            onChange={(e) => set('npiNumber', e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="1234567890"
            inputMode="numeric"
            style={{ maxWidth: '180px' }}
          />
        </div>

        {/* Photo upload */}
        <div>
          <label style={labelStyle}>
            Profile photo <span style={{ color: '#B0A89E', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
          </label>
          <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
          <UploadBtn onClick={() => photoInputRef.current?.click()} disabled={photoUploading}>
            <UploadCloud size={16} />
            {photoUploading ? 'Uploading…' : croppedPreviewUrl ? 'Choose a different photo' : 'Upload a photo'}
          </UploadBtn>

          {cropImgSrc && !photoUploading && (
            <div style={{ marginTop: '16px', borderRadius: '12px', border: '1.5px solid #E8E0D5', padding: '16px', background: '#FDFAF6' }}>
              <p style={{ fontSize: '13px', color: '#6B6B6B', marginBottom: '12px' }}>Drag to frame your photo, then confirm.</p>
              <ReactCrop crop={crop} onChange={(c) => setCrop(c)} onComplete={(c) => setCompletedCrop(c)} aspect={1} circularCrop className="max-h-80 overflow-hidden rounded-xl">
                <img ref={cropImgRef} src={cropImgSrc} alt="Crop preview" onLoad={onCropImageLoad} className="max-h-80 w-full object-contain" />
              </ReactCrop>
              <div style={{ marginTop: '12px' }}>
                <PrimaryBtn onClick={handleCropConfirm} disabled={!completedCrop}>Confirm crop</PrimaryBtn>
              </div>
            </div>
          )}

          {croppedPreviewUrl && !cropImgSrc && (
            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img src={croppedPreviewUrl} alt="Profile photo preview" style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E8E0D5' }} />
              <p style={{ fontSize: '13px', color: '#72B89A', fontWeight: 600 }}>Looking great.</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  function renderStep2() {
    return (
      <div>
        <LongTextarea
          id="bedsideManner"
          label="Your bedside manner"
          prompt="How do patients typically describe the way you communicate with them?"
          value={form.bedsideManner}
          onChange={(v) => set('bedsideManner', v)}
        />
        <LongTextarea
          id="explainsComplexConcepts"
          label="Explaining the complicated stuff"
          prompt="Walk us through how you'd explain a new diagnosis to someone with no medical background."
          value={form.explainsComplexConcepts}
          onChange={(v) => set('explainsComplexConcepts', v)}
        />
        <LongTextarea
          id="handlesPatientAnxiety"
          label="When a patient is scared"
          prompt="Describe how you approach a patient who is frightened or resistant to treatment."
          value={form.handlesPatientAnxiety}
          onChange={(v) => set('handlesPatientAnxiety', v)}
        />
        <LongTextarea
          id="patientInvolvementPhilosophy"
          label="Your philosophy on shared decisions"
          prompt="How much do you involve patients in choosing their own treatment path?"
          value={form.patientInvolvementPhilosophy}
          onChange={(v) => set('patientInvolvementPhilosophy', v)}
        />
      </div>
    )
  }

  function renderStep3() {
    return (
      <div>
        <LongTextarea
          id="typicalFirstAppointment"
          label="A typical first visit"
          prompt="Walk us through what a patient should expect from the moment they walk in — from your perspective."
          value={form.typicalFirstAppointment}
          onChange={(v) => set('typicalFirstAppointment', v)}
        />
        <LongTextarea
          id="hesitantPatientExample"
          label="The patient who almost didn't come back"
          prompt="Share an example of how you built trust with someone who was skeptical or nervous — no names or identifying details."
          value={form.hesitantPatientExample}
          onChange={(v) => set('hesitantPatientExample', v)}
        />
        <LongTextarea
          id="patientDepartureFeeling"
          label="What you want them to carry home"
          prompt="What do you want patients to feel when they leave your office?"
          value={form.patientDepartureFeeling}
          onChange={(v) => set('patientDepartureFeeling', v)}
        />
      </div>
    )
  }

  function renderStep4() {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        {/* PHI Warning */}
        <div style={{ display: 'flex', gap: '12px', borderRadius: '12px', background: 'rgba(249,168,66,0.1)', border: '1.5px solid rgba(249,168,66,0.4)', padding: '14px 16px', alignItems: 'flex-start' }}>
          <AlertTriangle size={18} style={{ color: '#F9A842', flexShrink: 0, marginTop: '1px' }} />
          <p style={{ fontSize: '13px', color: '#7A5C00', lineHeight: '1.55', margin: 0 }}>
            <strong>Heads up:</strong> Please don't upload anything containing patient health information (PHI) — no names, dates of birth, diagnoses, or identifying details.
          </p>
        </div>

        {/* Video upload */}
        <div>
          <label style={labelStyle}>
            Introduction video <span style={{ color: '#F4736A' }}>*</span>
          </label>
          <p style={promptStyle}>Record a 1–3 minute video introducing yourself to prospective patients. Speak naturally — this is how patients will first get to know you.</p>
          <p style={{ fontSize: '12px', color: '#B0A89E', marginBottom: '10px' }}>MP4, MOV, or WebM · max 500 MB</p>
          <input ref={videoInputRef} type="file" accept="video/mp4,video/quicktime,video/webm" className="hidden" onChange={handleVideoChange} />
          <UploadBtn onClick={() => videoInputRef.current?.click()} disabled={videoUploading}>
            <Video size={16} />
            {videoUploading ? 'Uploading…' : videoFilename ? `Uploaded: ${videoFilename}` : 'Choose your video'}
          </UploadBtn>

          {videoUploading && (
            <div style={{ marginTop: '10px' }}>
              <div style={{ height: '6px', borderRadius: '999px', background: '#E8E0D5', overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: '999px', background: 'linear-gradient(90deg, #3DBDB5, #72B89A)', width: `${videoProgress}%`, transition: 'width 300ms ease' }} />
              </div>
              <p style={{ fontSize: '12px', color: '#6B6B6B', marginTop: '4px' }}>{videoProgress}%</p>
            </div>
          )}

          {form.introVideoUrl && !videoUploading && (
            <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} style={{ color: '#72B89A' }} />
              <span style={{ fontSize: '13px', color: '#72B89A', fontWeight: 600 }}>Video ready to go.</span>
            </div>
          )}
        </div>

        {/* Document upload */}
        <div>
          <label style={labelStyle}>
            Supporting documents <span style={{ color: '#B0A89E', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional, up to 3)</span>
          </label>
          <p style={promptStyle}>A welcome letter, your treatment philosophy, or anything that reflects how you practice. No PHI.</p>
          <p style={{ fontSize: '12px', color: '#B0A89E', marginBottom: '10px' }}>PDF or DOCX · max 10 MB each</p>
          <input ref={docInputRef} type="file" accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple className="hidden" onChange={handleDocumentChange} />
          {form.additionalDocumentUrls.length < 3 && (
            <UploadBtn onClick={() => docInputRef.current?.click()} disabled={docUploading}>
              <FileText size={16} />
              {docUploading ? 'Uploading…' : 'Choose documents'}
            </UploadBtn>
          )}
          {docFilenames.length > 0 && (
            <ul style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px', listStyle: 'none', padding: 0 }}>
              {docFilenames.map((name, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#72B89A', fontWeight: 500 }}>
                  <CheckCircle2 size={14} />
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    )
  }

  function renderStep5() {
    const specialty = form.specialty === 'Other' ? form.otherSpecialty : form.specialty
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <p style={{ fontSize: '14px', color: '#6B6B6B', lineHeight: '1.6', margin: 0 }}>
          Read through your information one last time. Once you submit, your profile will be queued for AI persona creation.
        </p>

        {/* Summary card */}
        <div style={{ borderRadius: '16px', background: '#FDFAF6', border: '1.5px solid #E8E0D5', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            ['Name', form.fullName],
            ['Pronouns', form.pronouns === 'Custom' ? form.customPronouns : form.pronouns],
            ['Specialty', specialty],
            ['Clinic', form.clinicName],
            ['Location', form.location],
            ['Years in practice', form.yearsInPractice],
            ['Intro video', form.introVideoUrl ? 'Uploaded' : 'Not uploaded'],
            ['Documents', docFilenames.length > 0 ? docFilenames.join(', ') : 'None'],
          ].map(([key, val]) => (
            <div key={key} style={{ display: 'flex', gap: '8px', fontSize: '14px' }}>
              <span style={{ fontWeight: 600, color: '#2D2D2D', minWidth: '140px', flexShrink: 0 }}>{key}</span>
              <span style={{ color: '#6B6B6B' }}>{val}</span>
            </div>
          ))}
        </div>

        {/* Confirmations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { id: 'confirmNoPHI', key: 'confirmNoPHI' as const, label: 'I confirm this information does not contain any patient health information (PHI)' },
            { id: 'confirmConsent', key: 'confirmConsent' as const, label: 'I confirm this video was recorded by me and I consent to its use in Prelude' },
            { id: 'confirmAIUse', key: 'confirmAIUse' as const, label: 'I understand my AI demo will be built from this information' },
          ].map(({ id, key, label }) => (
            <div key={id} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <Checkbox
                id={id}
                checked={form[key]}
                onCheckedChange={(v) => set(key, Boolean(v))}
                style={{ marginTop: '2px', accentColor: '#3DBDB5' }}
              />
              <label htmlFor={id} style={{ fontSize: '14px', color: '#2D2D2D', lineHeight: '1.55', cursor: 'pointer' }}>
                {label}
              </label>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ─── Step icon + badge ────────────────────────────────────────────────────

  const StepIcon = STEP_ICONS[step - 1]

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div style={{ minHeight: '100vh', background: '#FDFAF6', fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif', position: 'relative', overflow: 'hidden' }}>

      {/* Navbar */}
      <Navbar />

      {/* Animated background blobs */}
      <motion.div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(244,115,106,0.13) 0%, transparent 70%)' }}
        animate={{ x: [0, 12, -8, 0], y: [0, -14, 8, 0], scale: [1, 1.04, 0.97, 1] }}
        transition={{ duration: 12, ease: 'easeInOut', repeat: Infinity }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-20 -right-20 h-96 w-96 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(61,189,181,0.12) 0%, transparent 70%)' }}
        animate={{ x: [0, -10, 6, 0], y: [0, 12, -10, 0], scale: [1, 0.97, 1.04, 1] }}
        transition={{ duration: 14, ease: 'easeInOut', repeat: Infinity, delay: 2 }}
      />
      <motion.div
        className="pointer-events-none absolute top-1/3 -right-12 h-64 w-64 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(167,139,202,0.10) 0%, transparent 70%)' }}
        animate={{ x: [0, 6, -4, 0], y: [0, -8, 10, 0], scale: [1, 1.02, 0.99, 1] }}
        transition={{ duration: 16, ease: 'easeInOut', repeat: Infinity, delay: 5 }}
      />

      <div style={{ position: 'relative', zIndex: 1, padding: '40px 16px 80px' }}>
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>

        {/* PHI disclaimer — steps 2–5 */}
        <AnimatePresence>
          {step > 1 && (
            <motion.div
              key="phi-banner"
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ overflow: 'hidden', marginBottom: '20px' }}
            >
              <div style={{
                display: 'flex',
                gap: '12px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, rgba(249,168,66,0.12), rgba(249,168,66,0.06))',
                border: '1.5px solid rgba(249,168,66,0.45)',
                padding: '14px 18px',
                alignItems: 'flex-start',
              }}>
                <ShieldAlert size={18} style={{ color: '#E8903A', flexShrink: 0, marginTop: '1px' }} />
                <p style={{ fontSize: '13px', color: '#7A5C00', lineHeight: '1.55', margin: 0, fontFamily: 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif' }}>
                  <strong>No patient information, please.</strong>{' '}
                  Don't include any PHI — no patient names, dates of birth, diagnoses, or identifying details anywhere in your responses.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontFamily: 'var(--font-lora), Georgia, serif', fontSize: '32px', fontWeight: 700, color: '#2D2D2D', margin: '0 0 8px' }}>
            Build your Prelude profile
          </h1>
          <p style={{ fontSize: '15px', color: '#6B6B6B', margin: 0 }}>
            This is what patients see before they decide to book.
          </p>
        </div>

        {/* Step segments */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
            {Array.from({ length: TOTAL_STEPS }, (_, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: '4px',
                  borderRadius: '999px',
                  background: i + 1 <= step
                    ? 'linear-gradient(90deg, #F4736A, #F9A842)'
                    : '#E8E0D5',
                  transition: 'background 400ms ease',
                }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#B0A89E' }}>
            <span>Step {step} of {TOTAL_STEPS}</span>
            <span style={{ color: '#F4736A', fontWeight: 600 }}>{Math.round((step / TOTAL_STEPS) * 100)}% complete</span>
          </div>
        </div>

        {/* Card */}
        <div style={{ background: '#FFFFFF', borderRadius: '20px', boxShadow: '0 8px 32px rgba(244,115,106,0.12)', overflow: 'hidden' }}>

          {/* Card header */}
          <div style={{ padding: '32px 32px 24px', borderBottom: '1px solid #F0E8E0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, rgba(244,115,106,0.12), rgba(249,168,66,0.12))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <StepIcon size={20} style={{ color: '#F4736A' }} />
              </div>
              <div>
                <h2 style={{ fontFamily: 'var(--font-lora), Georgia, serif', fontSize: '22px', fontWeight: 700, color: '#2D2D2D', margin: '0 0 3px' }}>
                  {stepTitles[step - 1]}
                </h2>
                <p style={{ fontSize: '14px', color: '#6B6B6B', margin: 0 }}>
                  {stepDescriptions[step - 1]}
                </p>
              </div>
            </div>
          </div>

          {/* Card body */}
          <div style={{ padding: '28px 32px' }}>
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
            {step === 4 && renderStep4()}
            {step === 5 && renderStep5()}

            {error && (
              <div style={{ marginTop: '16px', borderRadius: '10px', background: 'rgba(244,115,106,0.08)', border: '1.5px solid rgba(244,115,106,0.3)', padding: '12px 16px', fontSize: '13px', color: '#C0392B' }}>
                {error}
              </div>
            )}

            {/* Navigation */}
            <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <GhostBtn onClick={() => { setError(null); setStep((s) => s - 1) }} disabled={step === 1}>
                Back
              </GhostBtn>

              {step < TOTAL_STEPS ? (
                <PrimaryBtn onClick={() => { setError(null); setStep((s) => s + 1) }} disabled={!canAdvance()}>
                  Continue
                </PrimaryBtn>
              ) : (
                <PrimaryBtn onClick={handleSubmit} disabled={!canAdvance() || submitting}>
                  {submitting ? 'One moment…' : "Let's go"}
                </PrimaryBtn>
              )}
            </div>
          </div>
        </div>

      </div>
      </div>
    </div>
  )
}
