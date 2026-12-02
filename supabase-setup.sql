-- ============================================
-- Brain Bloom — Supabase Database Setup
-- ============================================
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- Make sure you have Auth enabled in your project.

-- 1. Create the ideas table
CREATE TABLE IF NOT EXISTS ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'Uncategorized',
  status TEXT DEFAULT 'Inbox',
  priority TEXT,
  inspiration_url TEXT,
  canvas_x NUMERIC DEFAULT 100,
  canvas_y NUMERIC DEFAULT 100,
  rotation NUMERIC DEFAULT 0,
  note_color TEXT DEFAULT '#F8DDE5',
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 2. Create the idea_history table (preserves audit logs even after an idea is deleted)
CREATE TABLE IF NOT EXISTS idea_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID REFERENCES ideas(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL DEFAULT 'status_changed',
  idea_title TEXT,
  old_status TEXT,
  new_status TEXT NOT NULL,
  details JSONB,
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Grant table permissions to authenticated role & enable Row Level Security
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ideas TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.idea_history TO authenticated;

ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE idea_history ENABLE ROW LEVEL SECURITY;

-- 4. RLS policies for ideas — users can only access their own
DROP POLICY IF EXISTS "Users can view their own ideas" ON ideas;
CREATE POLICY "Users can view their own ideas"
  ON ideas FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own ideas" ON ideas;
CREATE POLICY "Users can insert their own ideas"
  ON ideas FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own ideas" ON ideas;
CREATE POLICY "Users can update their own ideas"
  ON ideas FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own ideas" ON ideas;
CREATE POLICY "Users can delete their own ideas"
  ON ideas FOR DELETE
  USING (auth.uid() = user_id);

-- 5. RLS policies for idea_history
DROP POLICY IF EXISTS "Users can view their own history" ON idea_history;
CREATE POLICY "Users can view their own history"
  ON idea_history FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own history" ON idea_history;
CREATE POLICY "Users can insert their own history"
  ON idea_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own history" ON idea_history;
CREATE POLICY "Users can delete their own history"
  ON idea_history FOR DELETE
  USING (auth.uid() = user_id);

-- 6. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ideas_user_id ON ideas(user_id);
CREATE INDEX IF NOT EXISTS idx_ideas_status ON ideas(status);
CREATE INDEX IF NOT EXISTS idx_ideas_category ON ideas(category);
CREATE INDEX IF NOT EXISTS idx_idea_history_idea_id ON idea_history(idea_id);
CREATE INDEX IF NOT EXISTS idx_idea_history_user_id ON idea_history(user_id);

-- 7. Auto-update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ideas_updated_at
  BEFORE UPDATE ON ideas
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
