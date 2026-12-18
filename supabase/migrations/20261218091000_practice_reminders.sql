-- One friendly practice reminder a day, at a time the parent or learner picks.
--
-- The phone gives us a "push subscription" (an https endpoint + two keys) when
-- someone turns the reminder on. We keep only that, the chosen time and the
-- phone's time zone: no name, no account, no progress. The endpoint is the
-- secret, so only the phone that has it can change or remove its row.
--
-- The `send-reminders` Edge Function (every 15 minutes, from pg_cron below)
-- asks due_practice_reminders() who is due and sends the push. Nobody is sent
-- one on a day they already opened the app, more than once a day, or between
-- 9 PM and 5 AM their time.
--
-- Before running: Dashboard → Database → Extensions, turn on pg_net (pg_cron is
-- already on for account deletions). Then run this file, then the cron block at
-- the bottom with your function URL and CRON_SECRET filled in.

begin;

create table if not exists public.practice_reminders (
  endpoint        text primary key check (char_length(endpoint) between 20 and 1000 and endpoint like 'https://%'),
  p256dh          text not null check (char_length(p256dh) between 20 and 200),
  auth_key        text not null check (char_length(auth_key) between 8 and 100),
  remind_minute   integer not null check (remind_minute between 300 and 1230),
  time_zone       text not null check (char_length(time_zone) between 1 and 64),
  last_active_on  date,
  last_sent_on    date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.practice_reminders enable row level security;
-- No policies: only the functions below (and the service role) touch it.
revoke all on table public.practice_reminders from public, anon, authenticated;
grant all on table public.practice_reminders to service_role;

-- Turn on, change the time, or say "I was here today" (p_active_on).
create or replace function public.save_practice_reminder(
  p_endpoint      text,
  p_p256dh        text,
  p_auth          text,
  p_remind_minute integer,
  p_time_zone     text,
  p_active_on     date default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tz text := coalesce(nullif(btrim(p_time_zone), ''), 'Africa/Lagos');
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = v_tz) then
    v_tz := 'Africa/Lagos';
  end if;
  if p_remind_minute is null or p_remind_minute < 300 or p_remind_minute > 1230 then
    return jsonb_build_object('ok', false, 'error', 'Pick a time between 5 AM and 8:30 PM.');
  end if;
  if not public.check_rate_limit('save_reminder', 40, 3600) then
    return jsonb_build_object('ok', false, 'error', 'Too many changes. Please try again later.');
  end if;

  insert into public.practice_reminders as r
    (endpoint, p256dh, auth_key, remind_minute, time_zone, last_active_on)
  values (p_endpoint, p_p256dh, p_auth, p_remind_minute, v_tz, p_active_on)
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh,
        auth_key = excluded.auth_key,
        remind_minute = excluded.remind_minute,
        time_zone = excluded.time_zone,
        last_active_on = greatest(r.last_active_on, excluded.last_active_on),
        updated_at = now();
  return jsonb_build_object('ok', true);
exception
  when check_violation or not_null_violation then
    return jsonb_build_object('ok', false, 'error', 'This phone''s reminder details were not valid.');
end;
$$;

create or replace function public.delete_practice_reminder(p_endpoint text)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  with gone as (delete from public.practice_reminders where endpoint = p_endpoint returning 1)
  select jsonb_build_object('ok', true, 'removed', (select count(*) from gone));
$$;

-- For the Edge Function only: who should get today's reminder now?
-- Due = local time is within an hour after their pick, 5 AM–9 PM local,
-- not sent today, and they haven't opened the app today.
create or replace function public.due_practice_reminders()
returns table (endpoint text, p256dh text, auth_key text, local_day date)
language sql
security definer
set search_path = ''
stable
as $$
  select r.endpoint, r.p256dh, r.auth_key, (now() at time zone r.time_zone)::date
    from public.practice_reminders r
   where extract(hour from now() at time zone r.time_zone) between 5 and 20
     and (extract(hour from now() at time zone r.time_zone) * 60
          + extract(minute from now() at time zone r.time_zone))::int
         between r.remind_minute and r.remind_minute + 59
     and r.last_sent_on is distinct from (now() at time zone r.time_zone)::date
     and r.last_active_on is distinct from (now() at time zone r.time_zone)::date
   limit 500;
$$;

create or replace function public.mark_practice_reminders_sent(p_sent text[], p_gone text[])
returns void
language sql
security definer
set search_path = ''
as $$
  update public.practice_reminders r
     set last_sent_on = (now() at time zone r.time_zone)::date
   where r.endpoint = any(coalesce(p_sent, '{}'));
  delete from public.practice_reminders where endpoint = any(coalesce(p_gone, '{}'));
$$;

revoke all on function public.save_practice_reminder(text, text, text, integer, text, date) from public;
revoke all on function public.delete_practice_reminder(text) from public;
revoke all on function public.due_practice_reminders() from public, anon, authenticated;
revoke all on function public.mark_practice_reminders_sent(text[], text[]) from public, anon, authenticated;
grant execute on function public.save_practice_reminder(text, text, text, integer, text, date) to anon, authenticated;
grant execute on function public.delete_practice_reminder(text) to anon, authenticated;
grant execute on function public.due_practice_reminders() to service_role;
grant execute on function public.mark_practice_reminders_sent(text[], text[]) to service_role;

commit;

-- ---------------------------------------------------------------------------
-- Run once, after deploying the send-reminders function. Replace both
-- <...> parts: the project ref (from your Supabase URL) and the same
-- CRON_SECRET you set in Edge Function secrets.
--
-- create extension if not exists pg_net;
-- select cron.schedule(
--   'send-practice-reminders',
--   '*/15 * * * *',
--   $cron$
--   select net.http_post(
--     url := 'https://<project-ref>.supabase.co/functions/v1/send-reminders',
--     headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '<CRON_SECRET>'),
--     body := '{}'::jsonb
--   );
--   $cron$
-- );
