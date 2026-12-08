-- Anonymous in-app feedback.
-- The browser never touches this table: it posts to the submit-feedback Edge
-- Function, which checks the message, rate-limits by IP, inserts the row with
-- the service role and (optionally) emails the owner. No names, emails, phone
-- numbers, IPs or account ids are stored.

create table if not exists public.feedback (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  rating      smallint check (rating between 1 and 4),
  category    text not null check (category in ('bug', 'wrong_answer', 'idea', 'other')),
  message     text not null default '' check (char_length(message) <= 1000),
  band        text check (char_length(band) <= 20),
  page        text check (char_length(page) <= 120),
  lang        text check (char_length(lang) <= 8),
  app_role    text check (app_role in ('learner', 'parent', 'teacher')),
  constraint feedback_not_empty check (rating is not null or char_length(btrim(message)) > 0)
);

create index if not exists feedback_created_at_idx on public.feedback (created_at desc);

alter table public.feedback enable row level security;
-- No policies: anon and signed-in users can neither read nor write directly.
revoke all on table public.feedback from public, anon, authenticated;
grant all on table public.feedback to service_role;
