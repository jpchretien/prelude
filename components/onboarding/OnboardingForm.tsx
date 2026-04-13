'use client'

import { useState, useRef, useCallback } from 'react'
import ReactCrop, { centerCrop, makeAspectCrop, type Crop, type PixelCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormData {
  // Step 1
  fullName: string
  pronouns: string
  customPronouns: string
  specialty: string
  otherSpecialty: string
  clinicName: string
  location: string
  yearsInPractice: string
  photoUrl: string | null
  // Step 2
  bedsideManner: string
  explainsComplexConcepts: string
  handlesPatientAnxiety: string
  patientInvolvementPhilosophy: string
  // Step 3
  typicalFirstAppointment: string
  hesitantPatientExample: string
  patientDepartureFeeling: string
  // Step 4
  introVideoUrl: string | null
  additionalDocumentUrls: string[]
  // Step 5 confirmations
  confirmNoPHI: boolean
  confirmConsent: boolean
  confirmAIUse: boolean
}

interface Props {
  userId: string
  initialFullName: string
}

const PRONOUNS = [
  'He/Him',
  'She/Her',
  'They/Them',
  'Prefer not to say',
  'Custom',
]

const SPECIALTIES = [
  'Cardiology',
  'Dermatology',
  'Family Medicine',
  'Internal Medicine',
  'Neurology',
  'Oncology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'Other',
]

const TOTAL_STEPS = 5
const MIN_CHARS = 100
const MAX_CHARS = 1000

// ─── Character count helper ───────────────────────────────────────────────────

function CharCount({ value, min = MIN_CHARS, max = MAX_CHARS }: { value: string; min?: number; max?: number }) {
  const len = value.length
  const tooShort = len > 0 && len < min
  const tooLong = len > max
  return (
    <p className={`text-xs mt-1 ${tooLong ? 'text-red-500' : tooShort ? 'text-amber-600' : 'text-muted-foreground'}`}>
      {len}/{max} characters{len < min ? ` (minimum ${min})` : ''}
    </p>
  )
}

// ─── Textarea with character count ───────────────────────────────────────────

function LongTextarea({
  id,
  label,
  prompt,
  value,
  onChange,
}: {
  id: string
  label: string
  prompt: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <p className="text-sm text-muted-foreground">{prompt}</p>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        maxLength={MAX_CHARS}
        placeholder="Write at least 100 characters…"
      />
      <CharCount value={value} />
    </div>
  )
}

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

  // Upload state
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

  // ─── Validation per step ────────────────────────────────────────────────────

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

  // ─── File uploads ───────────────────────────────────────────────────────────

  async function uploadFile(
    file: File,
    path: string,
  ): Promise<string> {
    const { data, error } = await supabase.storage
      .from('doctor-media')
      .upload(path, file, { upsert: true })

    if (error) throw new Error(error.message)

    const { data: urlData } = supabase.storage
      .from('doctor-media')
      .getPublicUrl(data.path)

    return urlData.publicUrl
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      setError('Photo must be a JPEG, PNG, or WebP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo must be under 5 MB.')
      return
    }

    setError(null)
    setPhotoFilename(file.name)
    // Reset any previous crop/preview
    setCrop(undefined)
    setCompletedCrop(undefined)
    setCroppedPreviewUrl(null)
    set('photoUrl', null)

    const reader = new FileReader()
    reader.onload = () => setCropImgSrc(reader.result as string)
    reader.readAsDataURL(file)

    // Reset input so re-selecting the same file triggers onChange again
    e.target.value = ''
  }

  function onCropImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget
    setCrop(
      centerCrop(
        makeAspectCrop({ unit: '%', width: 90 }, 1, width, height),
        width,
        height,
      )
    )
  }

  async function getCroppedBlob(image: HTMLImageElement, pixelCrop: PixelCrop): Promise<Blob> {
    const canvas = document.createElement('canvas')
    const scaleX = image.naturalWidth / image.width
    const scaleY = image.naturalHeight / image.height
    canvas.width = pixelCrop.width
    canvas.height = pixelCrop.height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(
      image,
      pixelCrop.x * scaleX,
      pixelCrop.y * scaleY,
      pixelCrop.width * scaleX,
      pixelCrop.height * scaleY,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height,
    )
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Canvas produced no output.'))),
        'image/jpeg',
        0.92,
      )
    })
  }

  const handleCropConfirm = useCallback(async () => {
    if (!cropImgRef.current || !completedCrop) return

    setPhotoUploading(true)
    setError(null)
    try {
      const blob = await getCroppedBlob(cropImgRef.current, completedCrop)
      // Keep a local preview URL
      setCroppedPreviewUrl(URL.createObjectURL(blob))
      // Upload the cropped blob
      const filename = `${photoFilename ?? 'photo'}-cropped.jpg`
      const path = `${userId}/photo/${filename}`
      const { data, error: uploadError } = await supabase.storage
        .from('doctor-media')
        .upload(path, blob, { upsert: true, contentType: 'image/jpeg' })
      if (uploadError) throw new Error(uploadError.message)
      const { data: urlData } = supabase.storage.from('doctor-media').getPublicUrl(data.path)
      set('photoUrl', urlData.publicUrl)
      setCropImgSrc('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.')
      setCroppedPreviewUrl(null)
    } finally {
      setPhotoUploading(false)
    }
  }, [completedCrop, photoFilename, userId])

  async function handleVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const allowed = ['video/mp4', 'video/quicktime', 'video/webm']
    if (!allowed.includes(file.type)) {
      setError('Video must be MP4, MOV, or WebM.')
      return
    }
    if (file.size > 500 * 1024 * 1024) {
      setError('Video must be under 500 MB.')
      return
    }

    setVideoUploading(true)
    setVideoProgress(0)
    setError(null)
    try {
      const path = `${userId}/video/${file.name}`
      // Simulate progress since Supabase JS v2 doesn't expose upload progress
      const progressInterval = setInterval(() => {
        setVideoProgress((p) => Math.min(p + 10, 90))
      }, 300)
      const url = await uploadFile(file, path)
      clearInterval(progressInterval)
      setVideoProgress(100)
      set('introVideoUrl', url)
      setVideoFilename(file.name)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video upload failed.')
    } finally {
      setVideoUploading(false)
    }
  }

  async function handleDocumentChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return

    const remaining = 3 - form.additionalDocumentUrls.length
    if (files.length > remaining) {
      setError(`You can only upload ${remaining} more document(s).`)
      return
    }

    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]
    for (const file of files) {
      if (!allowed.includes(file.type)) {
        setError('Documents must be PDF or DOCX.')
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        setError(`"${file.name}" exceeds the 10 MB limit.`)
        return
      }
    }

    setDocUploading(true)
    setError(null)
    try {
      const urls: string[] = []
      const names: string[] = []
      for (const file of files) {
        const path = `${userId}/documents/${file.name}`
        const url = await uploadFile(file, path)
        urls.push(url)
        names.push(file.name)
      }
      set('additionalDocumentUrls', [...form.additionalDocumentUrls, ...urls])
      setDocFilenames((prev) => [...prev, ...names])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document upload failed.')
    } finally {
      setDocUploading(false)
      if (docInputRef.current) docInputRef.current.value = ''
    }
  }

  // ─── Submit ─────────────────────────────────────────────────────────────────

  async function handleSubmit() {
    setSubmitting(true)
    setError(null)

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
      is_published: false,
      onboarding_completed: true,
      onboarding_completed_at: new Date().toISOString(),
    }

    const { data: existing } = await supabase
      .from('doctor_profiles')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle()

    const { error: saveError } = existing
      ? await supabase.from('doctor_profiles').update(profileData).eq('user_id', userId)
      : await supabase.from('doctor_profiles').insert(profileData)

    if (saveError) {
      setError(saveError.message)
      setSubmitting(false)
      return
    }

    // Also update full_name in profiles if it changed
    await supabase
      .from('profiles')
      .update({ full_name: form.fullName })
      .eq('id', userId)

    router.push('/dashboard')
  }

  // ─── Step renders ────────────────────────────────────────────────────────────

  function renderStep1() {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            value={form.fullName}
            onChange={(e) => set('fullName', e.target.value)}
            placeholder="Dr. Jane Smith"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="pronouns">Pronouns</Label>
          <Select value={form.pronouns} onValueChange={(v) => {
            set('pronouns', v ?? '')
            if (v !== 'Custom') set('customPronouns', '')
          }}>
            <SelectTrigger id="pronouns">
              <SelectValue placeholder="Select your pronouns" />
            </SelectTrigger>
            <SelectContent>
              {PRONOUNS.map((p) => (
                <SelectItem key={p} value={p}>{p}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.pronouns === 'Custom' && (
            <Input
              id="customPronouns"
              value={form.customPronouns}
              onChange={(e) => set('customPronouns', e.target.value)}
              placeholder="e.g. Ze/Zir"
            />
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="specialty">Medical specialty</Label>
          <Select value={form.specialty} onValueChange={(v) => {
            set('specialty', v ?? '')
            if (v !== 'Other') set('otherSpecialty', '')
          }}>
            <SelectTrigger id="specialty">
              <SelectValue placeholder="Select your specialty" />
            </SelectTrigger>
            <SelectContent>
              {SPECIALTIES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.specialty === 'Other' && (
            <Input
              id="otherSpecialty"
              value={form.otherSpecialty}
              onChange={(e) => set('otherSpecialty', e.target.value)}
              placeholder="Enter your specialty"
            />
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="clinicName">Clinic or hospital name</Label>
          <Input
            id="clinicName"
            value={form.clinicName}
            onChange={(e) => set('clinicName', e.target.value)}
            placeholder="City Medical Center"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">City and state</Label>
          <Input
            id="location"
            value={form.location}
            onChange={(e) => set('location', e.target.value)}
            placeholder="San Francisco, CA"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="years">Years in practice</Label>
          <Input
            id="years"
            type="number"
            min={0}
            max={60}
            value={form.yearsInPractice}
            onChange={(e) => set('yearsInPractice', e.target.value)}
            placeholder="10"
          />
        </div>

        <div className="space-y-3">
          <Label>Profile photo <span className="text-muted-foreground">(optional)</span></Label>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handlePhotoChange}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => photoInputRef.current?.click()}
            disabled={photoUploading}
            className="w-full"
          >
            {photoUploading ? 'Uploading…' : croppedPreviewUrl ? 'Choose a different photo' : 'Choose photo'}
          </Button>

          {/* Crop tool — shown after file selected, before confirmed */}
          {cropImgSrc && !photoUploading && (
            <div className="space-y-3 rounded-md border p-4">
              <p className="text-sm text-muted-foreground">Drag to adjust the crop, then confirm.</p>
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={1}
                circularCrop
                className="max-h-80 overflow-hidden rounded-md"
              >
                <img
                  ref={cropImgRef}
                  src={cropImgSrc}
                  alt="Crop preview"
                  onLoad={onCropImageLoad}
                  className="max-h-80 w-full object-contain"
                />
              </ReactCrop>
              <Button
                type="button"
                onClick={handleCropConfirm}
                disabled={!completedCrop}
                className="w-full"
              >
                Confirm crop
              </Button>
            </div>
          )}

          {/* Circular preview — shown after crop is confirmed */}
          {croppedPreviewUrl && !cropImgSrc && (
            <div className="flex items-center gap-3">
              <img
                src={croppedPreviewUrl}
                alt="Profile photo preview"
                className="h-20 w-20 rounded-full object-cover border"
              />
              <p className="text-sm text-muted-foreground">Photo uploaded.</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  function renderStep2() {
    return (
      <div className="space-y-6">
        <LongTextarea
          id="bedsideManner"
          label="Bedside manner"
          prompt="How do patients typically describe the way you communicate with them?"
          value={form.bedsideManner}
          onChange={(v) => set('bedsideManner', v)}
        />
        <LongTextarea
          id="explainsComplexConcepts"
          label="Explaining complex concepts"
          prompt="Walk us through how you would explain a new diagnosis to a patient with no medical background."
          value={form.explainsComplexConcepts}
          onChange={(v) => set('explainsComplexConcepts', v)}
        />
        <LongTextarea
          id="handlesPatientAnxiety"
          label="Handling patient anxiety"
          prompt="Describe how you approach a patient who is scared or resistant to treatment."
          value={form.handlesPatientAnxiety}
          onChange={(v) => set('handlesPatientAnxiety', v)}
        />
        <LongTextarea
          id="patientInvolvementPhilosophy"
          label="Patient involvement philosophy"
          prompt="How much do you involve patients in decision-making about their treatment plan?"
          value={form.patientInvolvementPhilosophy}
          onChange={(v) => set('patientInvolvementPhilosophy', v)}
        />
      </div>
    )
  }

  function renderStep3() {
    return (
      <div className="space-y-6">
        <LongTextarea
          id="typicalFirstAppointment"
          label="A typical first appointment"
          prompt="Walk us through what a patient should expect in their first visit with you, from the moment they walk in."
          value={form.typicalFirstAppointment}
          onChange={(v) => set('typicalFirstAppointment', v)}
        />
        <LongTextarea
          id="hesitantPatientExample"
          label="Helping a hesitant patient"
          prompt="Share an example of how you built trust with a patient who was skeptical or nervous — no names or identifying details."
          value={form.hesitantPatientExample}
          onChange={(v) => set('hesitantPatientExample', v)}
        />
        <LongTextarea
          id="patientDepartureFeeling"
          label="What you want patients to feel"
          prompt="What do you want patients to feel when they leave your office?"
          value={form.patientDepartureFeeling}
          onChange={(v) => set('patientDepartureFeeling', v)}
        />
      </div>
    )
  }

  function renderStep4() {
    return (
      <div className="space-y-6">
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <strong>Important:</strong> Do not upload anything containing patient health information (PHI).
          This includes patient names, dates of birth, diagnoses, or any other identifying details.
        </div>

        {/* Video upload */}
        <div className="space-y-2">
          <Label>
            Introduction video <span className="text-red-500">*</span>
          </Label>
          <p className="text-sm text-muted-foreground">
            Record a 1–3 minute video introducing yourself to prospective patients. Speak naturally —
            this is how patients will get to know you.
          </p>
          <p className="text-xs text-muted-foreground">
            Accepted formats: MP4, MOV, WebM. Max size: 500 MB.
          </p>
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm"
            className="hidden"
            onChange={handleVideoChange}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => videoInputRef.current?.click()}
            disabled={videoUploading}
            className="w-full"
          >
            {videoUploading ? 'Uploading…' : videoFilename ? `Uploaded: ${videoFilename}` : 'Choose video'}
          </Button>
          {videoUploading && (
            <div className="space-y-1">
              <Progress value={videoProgress} className="h-2" />
              <p className="text-xs text-muted-foreground">{videoProgress}%</p>
            </div>
          )}
          {form.introVideoUrl && !videoUploading && (
            <p className="text-sm text-green-700">Video uploaded successfully.</p>
          )}
        </div>

        {/* Document upload */}
        <div className="space-y-2">
          <Label>
            Additional documents <span className="text-muted-foreground">(optional, max 3)</span>
          </Label>
          <p className="text-sm text-muted-foreground">
            Upload any additional materials that reflect your practice — a patient welcome letter,
            a treatment philosophy document, etc.
          </p>
          <p className="text-xs text-muted-foreground">
            Accepted formats: PDF, DOCX. Max size: 10 MB each. No PHI.
          </p>
          <input
            ref={docInputRef}
            type="file"
            accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            multiple
            className="hidden"
            onChange={handleDocumentChange}
          />
          {form.additionalDocumentUrls.length < 3 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => docInputRef.current?.click()}
              disabled={docUploading}
              className="w-full"
            >
              {docUploading ? 'Uploading…' : 'Choose documents'}
            </Button>
          )}
          {docFilenames.length > 0 && (
            <ul className="space-y-1">
              {docFilenames.map((name, i) => (
                <li key={i} className="text-sm text-green-700">✓ {name}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    )
  }

  function renderStep5() {
    return (
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground">
          Review your information before submitting. Once submitted, your profile will be queued
          for AI persona creation.
        </p>

        {/* Summary */}
        <div className="rounded-md border bg-muted/30 p-4 space-y-3 text-sm">
          <div><span className="font-medium">Name:</span> {form.fullName}</div>
          <div><span className="font-medium">Pronouns:</span> {form.pronouns === 'Custom' ? form.customPronouns : form.pronouns}</div>
          <div><span className="font-medium">Specialty:</span> {form.specialty === 'Other' ? form.otherSpecialty : form.specialty}</div>
          <div><span className="font-medium">Clinic:</span> {form.clinicName}</div>
          <div><span className="font-medium">Location:</span> {form.location}</div>
          <div><span className="font-medium">Years in practice:</span> {form.yearsInPractice}</div>
          <div><span className="font-medium">Video:</span> {form.introVideoUrl ? 'Uploaded' : 'Not uploaded'}</div>
          <div><span className="font-medium">Documents:</span> {docFilenames.length > 0 ? docFilenames.join(', ') : 'None'}</div>
        </div>

        {/* Confirmations */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Checkbox
              id="confirmNoPHI"
              checked={form.confirmNoPHI}
              onCheckedChange={(v) => set('confirmNoPHI', Boolean(v))}
            />
            <Label htmlFor="confirmNoPHI" className="leading-snug cursor-pointer">
              I confirm this information does not contain any patient health information (PHI)
            </Label>
          </div>
          <div className="flex items-start gap-3">
            <Checkbox
              id="confirmConsent"
              checked={form.confirmConsent}
              onCheckedChange={(v) => set('confirmConsent', Boolean(v))}
            />
            <Label htmlFor="confirmConsent" className="leading-snug cursor-pointer">
              I confirm this video was recorded by me and I consent to its use in Prelude
            </Label>
          </div>
          <div className="flex items-start gap-3">
            <Checkbox
              id="confirmAIUse"
              checked={form.confirmAIUse}
              onCheckedChange={(v) => set('confirmAIUse', Boolean(v))}
            />
            <Label htmlFor="confirmAIUse" className="leading-snug cursor-pointer">
              I understand my AI demo will be built from this information
            </Label>
          </div>
        </div>
      </div>
    )
  }

  const stepTitles = [
    'Basic Information',
    'Communication Style',
    'Patient Interaction Examples',
    'Media Uploads',
    'Review & Submit',
  ]

  const stepDescriptions = [
    'Tell us about your practice.',
    'Help us understand how you communicate with patients.',
    'Share examples from your practice.',
    'Upload your introduction video.',
    'Confirm and submit your profile.',
  ]

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="w-full px-4 py-16">
      {/* Progress */}
      <div className="mx-auto mb-8 max-w-3xl space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Step {step} of {TOTAL_STEPS}</span>
          <span>{Math.round((step / TOTAL_STEPS) * 100)}% complete</span>
        </div>
        <Progress value={(step / TOTAL_STEPS) * 100} className="h-2" />
        <div className="flex gap-1 pt-1">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i + 1 <= step ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>
      </div>

      <Card className="mx-auto max-w-3xl">
        <CardHeader>
          <CardTitle>{stepTitles[step - 1]}</CardTitle>
          <CardDescription>{stepDescriptions[step - 1]}</CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
          {step === 5 && renderStep5()}

          {error && (
            <p className="mt-4 text-sm text-red-600">{error}</p>
          )}

          {/* Navigation */}
          <div className="mt-6 flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => { setError(null); setStep((s) => s - 1) }}
              disabled={step === 1}
            >
              Back
            </Button>

            {step < TOTAL_STEPS ? (
              <Button
                type="button"
                onClick={() => { setError(null); setStep((s) => s + 1) }}
                disabled={!canAdvance()}
              >
                Next
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={!canAdvance() || submitting}
              >
                {submitting ? 'Submitting…' : 'Submit profile'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
