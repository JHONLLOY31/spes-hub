-- 015_call_signals.sql: Ephemeral WebRTC signaling for 1-on-1 Messenger Video & Voice Calls.
-- Video/audio streams go peer-to-peer (never stored in DB); signal rows auto-clean after 5 minutes.

CREATE TABLE IF NOT EXISTS public.call_signals (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  call_id     UUID NOT NULL,
  caller_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  callee_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mode        TEXT NOT NULL DEFAULT 'video' CHECK (mode IN ('video', 'audio')),
  kind        TEXT NOT NULL CHECK (kind IN ('offer', 'answer', 'ice', 'decline', 'end', 'busy')),
  payload     JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Composite index for fast cursor-based polling by receiver
CREATE INDEX IF NOT EXISTS idx_call_signals_receiver_id
  ON public.call_signals (receiver_id, id);

-- Index for fast automatic cleanup of stale signals (>5 minutes old)
CREATE INDEX IF NOT EXISTS idx_call_signals_created_at
  ON public.call_signals (created_at);

-- Lock down with Row Level Security (Zero-Direct-Browser-Access policy)
ALTER TABLE public.call_signals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.call_signals FROM anon, authenticated;

NOTIFY pgrst, 'reload schema';
