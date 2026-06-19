-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- MindMap AI — Supabase Database Schema
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Profiles ─────────────────────────────

CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name     TEXT,
  avatar_url    TEXT,
  streak        INTEGER DEFAULT 0,
  notification_time TEXT DEFAULT '20:00',  -- HH:MM local time
  timezone      TEXT DEFAULT 'UTC',
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own profile"
  ON profiles FOR ALL USING (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── Mood Entries ──────────────────────────

CREATE TABLE mood_entries (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mood_level  SMALLINT NOT NULL CHECK (mood_level BETWEEN 1 AND 5),
  note        TEXT,
  tags        TEXT[],
  ai_insight  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX mood_entries_user_date ON mood_entries (user_id, created_at DESC);

ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own mood entries"
  ON mood_entries FOR ALL USING (auth.uid() = user_id);

-- ── Journal Entries ───────────────────────

CREATE TABLE journal_entries (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title          TEXT,
  content        TEXT NOT NULL,
  mood_level     SMALLINT CHECK (mood_level BETWEEN 1 AND 5),
  ai_reflection  TEXT,
  key_themes     TEXT[],
  emotional_tone TEXT,
  word_count     INTEGER DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX journal_entries_user_date ON journal_entries (user_id, created_at DESC);

ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own journal entries"
  ON journal_entries FOR ALL USING (auth.uid() = user_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER journal_updated_at
  BEFORE UPDATE ON journal_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Mood Analytics View ───────────────────

CREATE OR REPLACE VIEW mood_weekly_summary AS
SELECT
  user_id,
  DATE_TRUNC('week', created_at)::DATE AS week_start,
  ROUND(AVG(mood_level), 2)            AS avg_mood,
  COUNT(*)                             AS entry_count,
  MIN(mood_level)                      AS lowest,
  MAX(mood_level)                      AS highest
FROM mood_entries
GROUP BY user_id, DATE_TRUNC('week', created_at)
ORDER BY week_start DESC;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- Run this in Supabase SQL Editor
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
