-- Phase 3: Demo sessions — AI chat logging

CREATE TABLE demo_sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id     UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  patient_id    UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_token TEXT NOT NULL UNIQUE,
  messages      JSONB NOT NULL DEFAULT '[]',
  message_count INTEGER NOT NULL DEFAULT 0,
  started_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at      TIMESTAMPTZ
);

ALTER TABLE demo_sessions ENABLE ROW LEVEL SECURITY;

-- Doctors can read sessions for their own profile
CREATE POLICY "demo_sessions: doctors read own"
  ON demo_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM doctor_profiles dp
      WHERE dp.id = demo_sessions.doctor_id
        AND dp.user_id = auth.uid()
    )
  );

-- Authenticated patients can read their own sessions
CREATE POLICY "demo_sessions: patients read own"
  ON demo_sessions FOR SELECT
  USING (
    patient_id IS NOT NULL
    AND patient_id = auth.uid()
  );

-- Allow insert/update for all (including anon) — session_token scopes access
-- The API route uses service role for writes; anon users are identified by token
CREATE POLICY "demo_sessions: service role full access"
  ON demo_sessions FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Allow upsert from authenticated users (the chat API runs as the authed user)
CREATE POLICY "demo_sessions: authenticated upsert"
  ON demo_sessions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "demo_sessions: authenticated update own"
  ON demo_sessions FOR UPDATE
  TO authenticated
  USING (
    patient_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM doctor_profiles dp
      WHERE dp.id = demo_sessions.doctor_id
        AND dp.user_id = auth.uid()
    )
  );

-- Index for fast lookups by doctor and session token
CREATE INDEX demo_sessions_doctor_id_idx ON demo_sessions (doctor_id);
CREATE INDEX demo_sessions_session_token_idx ON demo_sessions (session_token);
