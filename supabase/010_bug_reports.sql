-- 010_bug_reports.sql — User bug reports with optional screenshot & Admin resolution status
create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  batch_code text,
  page text not null default 'General',
  description text not null,
  screenshot_path text,
  status text not null default 'open' check (status in ('open', 'resolved')),
  resolved_by text,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_bug_reports_created on public.bug_reports (created_at desc);

alter table public.bug_reports enable row level security;
revoke all on public.bug_reports from anon, authenticated;
