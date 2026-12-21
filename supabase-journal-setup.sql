-- ============================================
-- Brain Bloom — Manifesting Journal table
-- ============================================
-- Run this ONCE in the Supabase SQL Editor (after supabase-setup.sql).
-- Safe to re-run.

CREATE TABLE IF NOT EXISTS journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.journal_entries TO authenticated;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own journal" ON journal_entries;
CREATE POLICY "Users can view their own journal"
  ON journal_entries FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own journal" ON journal_entries;
CREATE POLICY "Users can insert their own journal"
  ON journal_entries FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own journal" ON journal_entries;
CREATE POLICY "Users can update their own journal"
  ON journal_entries FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own journal" ON journal_entries;
CREATE POLICY "Users can delete their own journal"
  ON journal_entries FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_journal_entries_user_created
  ON journal_entries(user_id, created_at DESC);

-- Make the API see the new table immediately
NOTIFY pgrst, 'reload schema';

-- Check: should return one row named journal_entries
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name = 'journal_entries';
