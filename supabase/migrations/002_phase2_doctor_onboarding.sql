-- Phase 2: Doctor onboarding — new columns + storage setup
-- Run this in the Supabase SQL editor

-- ─── doctor_profiles: new columns ────────────────────────────────────────────

ALTER TABLE doctor_profiles
  ADD COLUMN IF NOT EXISTS years_in_practice             INTEGER,
  ADD COLUMN IF NOT EXISTS bedside_manner                TEXT,
  ADD COLUMN IF NOT EXISTS explains_complex_concepts     TEXT,
  ADD COLUMN IF NOT EXISTS handles_patient_anxiety       TEXT,
  ADD COLUMN IF NOT EXISTS patient_involvement_philosophy TEXT,
  ADD COLUMN IF NOT EXISTS typical_first_appointment     TEXT,
  ADD COLUMN IF NOT EXISTS hesitant_patient_example      TEXT,
  ADD COLUMN IF NOT EXISTS patient_departure_feeling     TEXT,
  ADD COLUMN IF NOT EXISTS intro_video_url               TEXT,
  ADD COLUMN IF NOT EXISTS additional_document_urls      TEXT[],
  ADD COLUMN IF NOT EXISTS photo_url                     TEXT,
  ADD COLUMN IF NOT EXISTS onboarding_completed          BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS onboarding_completed_at       TIMESTAMPTZ;

-- ─── Storage: doctor-media bucket ────────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'doctor-media',
  'doctor-media',
  false,
  524288000,  -- 500 MB
  ARRAY[
    'video/mp4', 'video/quicktime', 'video/webm',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg', 'image/png', 'image/webp'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- ─── Storage RLS policies ─────────────────────────────────────────────────────

-- Doctors can upload to their own folder
CREATE POLICY "doctors upload own files"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'doctor-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'doctor'
    )
  );

-- Doctors can read their own files
CREATE POLICY "doctors read own files"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'doctor-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Doctors can delete their own files
CREATE POLICY "doctors delete own files"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'doctor-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Doctors can update (overwrite) their own files
CREATE POLICY "doctors update own files"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'doctor-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
