-- Run this in Supabase SQL Editor.
create table if not exists public.quiz_submissions (
  id uuid primary key default gen_random_uuid(),
  student_name text not null check (char_length(trim(student_name)) between 1 and 100),
  episode integer not null check (episode in (2, 4, 6, 8)),
  score integer not null check (score between 0 and 10),
  total_questions integer not null default 10 check (total_questions = 10),
  submitted_at timestamptz not null default now()
);

alter table public.quiz_submissions enable row level security;

-- The browser must never be allowed to read submissions directly.
-- Netlify Functions will insert and the admin dashboard will read them
-- using the server-side service role key.
