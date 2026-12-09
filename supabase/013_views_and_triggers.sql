-- 013_views_and_triggers.sql: Production SQL Views & Automatic Timestamp Trigger for SPES Hub.

-- 1. Automatic updated_at Trigger Function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_journals_updated_at ON public.journals;
CREATE TRIGGER trg_journals_updated_at
  BEFORE UPDATE ON public.journals
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_app_settings_updated_at ON public.app_settings;
CREATE TRIGGER trg_app_settings_updated_at
  BEFORE UPDATE ON public.app_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. View: Live Daily Attendance Summary (Asia/Manila Philippine Time)
CREATE OR REPLACE VIEW public.v_today_attendance AS
WITH today AS (
  SELECT (NOW() AT TIME ZONE 'Asia/Manila')::date AS d
),
slot_att AS (
  SELECT
    user_id,
    STRING_AGG(slot || ' (' || status || ')', ', ' ORDER BY submitted_at) AS slots_logged,
    TO_CHAR(MIN(submitted_at) AT TIME ZONE 'Asia/Manila', 'FMHH12:MI AM') AS first_time_in,
    SUM(COALESCE(late_minutes, 0)) AS total_late_mins,
    BOOL_OR(slot = 'AM_IN' AND on_time = TRUE AND EXTRACT(HOUR FROM (submitted_at AT TIME ZONE 'Asia/Manila')) < 7) AS is_very_early
  FROM public.attendance, today
  WHERE date = today.d AND status IN ('approved', 'pending')
  GROUP BY user_id
),
manual_att AS (
  SELECT user_id, STRING_AGG(period, ', ') AS manual_periods
  FROM public.attendance_manual, today
  WHERE date = today.d
  GROUP BY user_id
)
SELECT
  p.id AS user_id,
  p.spes_id,
  p.name,
  p.batch_code,
  COALESCE(s.first_time_in, CASE WHEN m.user_id IS NOT NULL THEN 'Manual' ELSE NULL END) AS first_time_in,
  COALESCE(s.slots_logged, CASE WHEN m.user_id IS NOT NULL THEN 'Marked Present (' || m.manual_periods || ')' ELSE 'Not yet logged' END) AS attendance_status,
  COALESCE(s.total_late_mins, 0) AS late_minutes,
  COALESCE(s.is_very_early, FALSE) AS is_very_early
FROM public.profiles p
LEFT JOIN slot_att s ON s.user_id = p.id
LEFT JOIN manual_att m ON m.user_id = p.id
WHERE p.role = 'beneficiary' AND p.status = 'approved';

-- 3. View: Batch Leaderboard Summary (Game Points + Admin Journal Points + Completed Rooms)
CREATE OR REPLACE VIEW public.v_batch_leaderboard AS
SELECT
  p.id AS user_id,
  p.spes_id,
  p.name,
  p.batch_code,
  b.name AS batch_name,
  COALESCE(pt.total, 0) AS game_points,
  COALESCE(j.journal_points, 0) AS journal_points,
  COALESCE(pt.total, 0) + COALESCE(j.journal_points, 0) AS combined_points,
  COALESCE(gp.rooms_completed, 0) AS rooms_completed
FROM public.profiles p
LEFT JOIN public.batches b ON b.code = p.batch_code
LEFT JOIN public.points pt ON pt.user_id = p.id
LEFT JOIN (
  SELECT user_id, SUM(COALESCE(points_awarded, 0)) AS journal_points
  FROM public.journals
  GROUP BY user_id
) j ON j.user_id = p.id
LEFT JOIN (
  SELECT user_id, COUNT(*) FILTER (WHERE done = TRUE) AS rooms_completed
  FROM public.game_progress
  GROUP BY user_id
) gp ON gp.user_id = p.id
WHERE p.role = 'beneficiary' AND p.status = 'approved'
ORDER BY p.batch_code, combined_points DESC, p.name ASC;
