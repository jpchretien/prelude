-- Enable UUID extension (enabled by default in Supabase)
-- Run this in the Supabase SQL editor

-- ─── Types ───────────────────────────────────────────────────────────────────

CREATE TYPE user_role AS ENUM ('doctor', 'patient');

-- ─── profiles ────────────────────────────────────────────────────────────────

CREATE TABLE profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  role       user_role NOT NULL,
  full_name  TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read and update their own profile
CREATE POLICY "profiles: own read"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles: own update"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Supabase Auth trigger will insert via service role; allow insert for the user themselves
CREATE POLICY "profiles: own insert"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ─── doctor_profiles ─────────────────────────────────────────────────────────

CREATE TABLE doctor_profiles (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  specialty           TEXT,
  clinic_name         TEXT,
  location            TEXT,
  bio                 TEXT,
  elevenlabs_voice_id TEXT,
  is_published        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE doctor_profiles ENABLE ROW LEVEL SECURITY;

-- Doctors can manage their own profile
CREATE POLICY "doctor_profiles: own all"
  ON doctor_profiles FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Patients can only see published doctor profiles
CREATE POLICY "doctor_profiles: patients see published"
  ON doctor_profiles FOR SELECT
  USING (
    is_published = TRUE
    AND EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'patient'
    )
  );

-- ─── patient_profiles ────────────────────────────────────────────────────────

CREATE TABLE patient_profiles (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date_of_birth DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE patient_profiles ENABLE ROW LEVEL SECURITY;

-- Patients can only access their own record; doctors cannot read this table
CREATE POLICY "patient_profiles: own all"
  ON patient_profiles FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─── Auth trigger: populate profiles on sign-up ───────────────────────────────

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name)
  VALUES (
    NEW.id,
    (NEW.raw_user_meta_data->>'role')::user_role,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
