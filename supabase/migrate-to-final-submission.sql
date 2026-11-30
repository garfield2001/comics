-- Run this only if you already ran the original schema.sql.
-- It changes the table from one row per episode to one row per completed adventure.
alter table public.quiz_submissions
  add column if not exists scores jsonb,
  add column if not exists total_score integer,
  alter column total_questions set default 40;

update public.quiz_submissions
set scores = jsonb_build_object(episode::text, score),
    total_score = score
where scores is null;

alter table public.quiz_submissions
  drop constraint if exists quiz_submissions_episode_check,
  drop constraint if exists quiz_submissions_score_check,
  drop constraint if exists quiz_submissions_total_questions_check;

alter table public.quiz_submissions
  drop column if exists episode,
  drop column if exists score;

alter table public.quiz_submissions
  alter column scores set not null,
  alter column total_score set not null;

alter table public.quiz_submissions
  add constraint quiz_submissions_total_score_check
    check (total_score between 0 and 40),
  add constraint quiz_submissions_total_questions_check
    check (total_questions = 40);
