-- Delete account with a 30-day grace period.
-- 1. Settings → Delete account emails a 6-digit code to the account's email.
-- 2. With a fresh code, the delete-account Edge Function adds a row here
--    (delete_after = now + 30 days) and signs the account out on every phone.
-- 3. Signing in again within 30 days shows "Keep my account?"; keeping it calls
--    cancel_my_account_deletion().
-- 4. A daily pg_cron job runs run_due_account_deletions(), which deletes the
--    auth user. public.user_accounts and this table cascade with it.

create table if not exists public.account_deletions (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  requested_at  timestamptz not null default now(),
  delete_after  timestamptz not null
);

create index if not exists account_deletions_due_idx on public.account_deletions (delete_after);

alter table public.account_deletions enable row level security;
-- No policies: only the Edge Function (service role) and the functions below touch it.
revoke all on table public.account_deletions from public, anon, authenticated;
grant all on table public.account_deletions to service_role;

-- When is my account due to be deleted? NULL if it isn't.
create or replace function public.my_account_deletion()
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select d.delete_after
  from public.account_deletions d
  where d.user_id = (select auth.uid());
$$;

-- "Keep my account": cancels a pending deletion for the signed-in user.
create or replace function public.cancel_my_account_deletion()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  removed integer;
begin
  if (select auth.uid()) is null then
    return false;
  end if;
  delete from public.account_deletions where user_id = (select auth.uid());
  get diagnostics removed = row_count;
  return removed > 0;
end;
$$;

revoke all on function public.my_account_deletion() from public, anon;
revoke all on function public.cancel_my_account_deletion() from public, anon;
grant execute on function public.my_account_deletion() to authenticated;
grant execute on function public.cancel_my_account_deletion() to authenticated;

-- Deletes every account whose 30 days are up. Run by pg_cron, never by the app.
create or replace function public.run_due_account_deletions()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted integer;
begin
  delete from auth.users u
  using public.account_deletions d
  where u.id = d.user_id
    and d.delete_after <= now();
  get diagnostics deleted = row_count;
  return deleted;
end;
$$;

revoke all on function public.run_due_account_deletions() from public, anon, authenticated;

-- Daily at 02:00 UTC (03:00 in Lagos).
create extension if not exists pg_cron;

select cron.unschedule(jobid)
from cron.job
where jobname = 'sabimaths-delete-due-accounts';

select cron.schedule(
  'sabimaths-delete-due-accounts',
  '0 2 * * *',
  $$select public.run_due_account_deletions();$$
);
