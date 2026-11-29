-- 009_message_images.sql — Allow sending images in Messenger direct messages
alter table public.messages
  add column if not exists image_path text;

alter table public.messages
  alter column body set default '';
