-- Phase 5 Track 2: Professional Verification

-- Add verification_status column
ALTER TABLE doctor_profiles
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (verification_status IN ('pending', 'in_review', 'verified', 'rejected'));

-- Add NPI number column (US National Provider Identifier)
ALTER TABLE doctor_profiles
  ADD COLUMN IF NOT EXISTS npi_number TEXT;
