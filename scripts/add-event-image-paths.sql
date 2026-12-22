alter table public.events
  add column if not exists image_1_path text,
  add column if not exists image_2_path text;
