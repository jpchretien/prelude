-- Phase 4: Voice cloning columns on doctor_profiles

ALTER TABLE doctor_profiles
  ADD COLUMN IF NOT EXISTS voice_cloning_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS vapi_assistant_id TEXT;
