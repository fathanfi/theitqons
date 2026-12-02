/*
  # Update students table structure

  Idempotent version for local restores where earlier migrations
  may already have added class_id / level_id / parent columns.
*/

CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS levels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE students ADD COLUMN IF NOT EXISTS class_id uuid REFERENCES classes(id);
ALTER TABLE students ADD COLUMN IF NOT EXISTS level_id uuid REFERENCES levels(id);
ALTER TABLE students ADD COLUMN IF NOT EXISTS father_name text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS mother_name text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS wali_name text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS school_info text;

-- Migrate existing data when legacy text columns still exist
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'students' AND column_name = 'class'
  ) THEN
    UPDATE students s
    SET class_id = (SELECT id FROM classes WHERE name = s.class)
    WHERE class_id IS NULL;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'students' AND column_name = 'level'
  ) THEN
    UPDATE students s
    SET level_id = (SELECT id FROM levels WHERE name = s.level)
    WHERE level_id IS NULL;
  END IF;
END $$;

ALTER TABLE students DROP COLUMN IF EXISTS teacher;
ALTER TABLE students DROP COLUMN IF EXISTS class;
ALTER TABLE students DROP COLUMN IF EXISTS level;

ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE levels ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated users to read classes" ON classes;
CREATE POLICY "Allow authenticated users to read classes"
  ON classes FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert classes" ON classes;
CREATE POLICY "Allow authenticated users to insert classes"
  ON classes FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update classes" ON classes;
CREATE POLICY "Allow authenticated users to update classes"
  ON classes FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete classes" ON classes;
CREATE POLICY "Allow authenticated users to delete classes"
  ON classes FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to read levels" ON levels;
CREATE POLICY "Allow authenticated users to read levels"
  ON levels FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert levels" ON levels;
CREATE POLICY "Allow authenticated users to insert levels"
  ON levels FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated users to update levels" ON levels;
CREATE POLICY "Allow authenticated users to update levels"
  ON levels FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to delete levels" ON levels;
CREATE POLICY "Allow authenticated users to delete levels"
  ON levels FOR DELETE TO authenticated USING (true);
