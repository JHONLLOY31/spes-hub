-- 014_batch_enrollments.sql: Multi-year SPES Batch Re-Enrollment & History (M:N between profiles and batches).
-- Safe to re-run (uses IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS public.batch_enrollments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  batch_code   TEXT NOT NULL REFERENCES public.batches(code) ON UPDATE CASCADE ON DELETE CASCADE,
  spes_id      TEXT,
  year         INT  NOT NULL,
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'rejected')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at  TIMESTAMPTZ,
  approved_by  TEXT,
  UNIQUE (user_id, batch_code)
);

CREATE INDEX IF NOT EXISTS idx_batch_enrollments_user   ON public.batch_enrollments (user_id, requested_at DESC);
CREATE INDEX IF NOT EXISTS idx_batch_enrollments_status ON public.batch_enrollments (status, requested_at DESC);

-- Backfill existing approved beneficiaries' current batch as 'active' history so their prior year is preserved.
INSERT INTO public.batch_enrollments (user_id, batch_code, spes_id, year, status, requested_at, approved_at, approved_by)
SELECT
  p.id,
  p.batch_code,
  p.spes_id,
  COALESCE(b.year, EXTRACT(YEAR FROM COALESCE(p.start_date, p.created_at))::int),
  'active',
  p.created_at,
  p.created_at,
  'System Migration'
FROM public.profiles p
JOIN public.batches b ON b.code = p.batch_code
WHERE p.role = 'beneficiary'
  AND p.status = 'approved'
  AND p.batch_code IS NOT NULL
ON CONFLICT (user_id, batch_code) DO NOTHING;

-- Lock down with Row Level Security (Zero-Direct-Browser-Access policy).
ALTER TABLE public.batch_enrollments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.batch_enrollments FROM anon, authenticated;

NOTIFY pgrst, 'reload schema';
