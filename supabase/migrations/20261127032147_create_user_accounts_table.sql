-- Cloud accounts: one row per signed-in user holding their synced learner profiles.
-- Read and written directly by the browser (src/lib/supabase-auth.ts) through
-- PostgREST with the user's own JWT, so row-level security limits every user
-- to their own row.

create table if not exists public.user_accounts (
  user_id          uuid primary key references auth.users (id) on delete cascade,
  email            text,
  profiles_json    jsonb not null default '{}'::jsonb,
  role_prefs_json  jsonb,
  settings_json    jsonb,
  total_solved     integer not null default 0 check (total_solved >= 0),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  -- Keep a single account from storing unbounded data (6 learners fit easily).
  constraint user_accounts_payload_size check (
    pg_column_size(profiles_json)
      + coalesce(pg_column_size(role_prefs_json), 0)
      + coalesce(pg_column_size(settings_json), 0) < 1048576
  )
);

comment on table public.user_accounts is
  'Synced SabiMaths learner profiles, role and settings for each signed-in account.';

alter table public.user_accounts enable row level security;

revoke all on public.user_accounts from anon;
revoke all on public.user_accounts from authenticated;
-- The client upserts with Prefer: resolution=merge-duplicates, which needs
-- SELECT, INSERT and UPDATE.
grant select, insert, update on public.user_accounts to authenticated;

drop policy if exists "user_accounts_select_own" on public.user_accounts;
create policy "user_accounts_select_own" on public.user_accounts
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_accounts_insert_own" on public.user_accounts;
create policy "user_accounts_insert_own" on public.user_accounts
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_accounts_update_own" on public.user_accounts;
create policy "user_accounts_update_own" on public.user_accounts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
