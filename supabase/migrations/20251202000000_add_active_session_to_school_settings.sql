ALTER TABLE public.school_settings
ADD COLUMN IF NOT EXISTS document_date text;

ALTER TABLE public.school_settings
ADD COLUMN IF NOT EXISTS active_session smallint NOT NULL DEFAULT 1;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'school_settings_active_session_check'
  ) THEN
    ALTER TABLE public.school_settings
    ADD CONSTRAINT school_settings_active_session_check CHECK (active_session IN (1, 2));
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
