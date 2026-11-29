-- 011_perf_indexes.sql — Composite indexes for fast multi-batch queries, analytics, and messaging
create index if not exists idx_profiles_role_batch_status
  on public.profiles (role, batch_code, status);

create index if not exists idx_attendance_user_date
  on public.attendance (user_id, date);

create index if not exists idx_attendance_status_date
  on public.attendance (status, date);

create index if not exists idx_journals_user_status
  on public.journals (user_id, status);

create index if not exists idx_messages_sender_receiver_ts
  on public.messages (sender_id, receiver_id, created_at desc);

create index if not exists idx_messages_receiver_unread
  on public.messages (receiver_id, sender_id)
  where read_at is null and unsent = false;

create index if not exists idx_notifications_target_ts
  on public.notifications (target, created_at desc);
