-- Security hardening part 1: table privilege lockdown, 1 MB payload cap,
-- legacy cloud_backups RPC retirement, and sliding-window rate limiter.

revoke all on table public.study_pods from public, anon, authenticated;
revoke all on table public.pod_challenges from public, anon, authenticated;
revoke all on table public.pod_submissions from public, anon, authenticated;

revoke all on table public.user_accounts from public, anon, authenticated;
grant select, insert, update on table public.user_accounts to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conrelid = 'public.user_accounts'::regclass
       and conname = 'user_accounts_payload_size'
  ) then
    alter table public.user_accounts
      add constraint user_accounts_payload_size check (
        pg_column_size(profiles_json)
          + coalesce(pg_column_size(role_prefs_json), 0)
          + coalesce(pg_column_size(settings_json), 0) < 1048576
      );
  end if;
end $$;

do $$
begin
  if to_regprocedure('public.load_cloud_backup(text)') is not null then
    revoke all on function public.load_cloud_backup(text) from public, anon, authenticated;
    alter function public.load_cloud_backup(text) set search_path = '';
  end if;
  if to_regprocedure('public.save_cloud_backup(text,text,text,text,text,jsonb,jsonb,integer,integer)') is not null then
    revoke all on function public.save_cloud_backup(text, text, text, text, text, jsonb, jsonb, integer, integer)
      from public, anon, authenticated;
    alter function public.save_cloud_backup(text, text, text, text, text, jsonb, jsonb, integer, integer)
      set search_path = '';
  end if;
end $$;

create table if not exists public.api_rate_limits (
  bucket_key    text primary key,
  hit_count     integer not null default 1 check (hit_count >= 0),
  window_until  timestamptz not null
);

alter table public.api_rate_limits enable row level security;
revoke all on table public.api_rate_limits from public, anon, authenticated;

create or replace function public.check_rate_limit(
  p_action          text,
  p_max_hits        integer,
  p_window_seconds  integer,
  p_client_key      text default null
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_headers jsonb := '{}'::jsonb;
  v_client  text;
  v_bucket  text;
  v_hits    integer;
begin
  if p_client_key is not null and btrim(p_client_key) <> '' then
    v_client := left(btrim(p_client_key), 80);
  else
    begin
      v_headers := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
    exception
      when others then
        v_headers := '{}'::jsonb;
    end;
    v_client := left(btrim(coalesce(
      nullif(split_part(coalesce(v_headers->>'x-forwarded-for', ''), ',', 1), ''),
      nullif(v_headers->>'cf-connecting-ip', ''),
      nullif(v_headers->>'x-real-ip', ''),
      'anon'
    )), 80);
  end if;

  if random() < 0.02 then
    delete from public.api_rate_limits where window_until < now();
  end if;

  v_bucket := left(coalesce(nullif(btrim(p_action), ''), 'default'), 40)
    || ':' || coalesce(nullif(v_client, ''), 'anon');

  insert into public.api_rate_limits as rl (bucket_key, hit_count, window_until)
  values (
    v_bucket,
    1,
    now() + make_interval(secs => greatest(1, p_window_seconds))
  )
  on conflict (bucket_key) do update
    set hit_count = case
          when rl.window_until <= now() then 1
          else rl.hit_count + 1
        end,
        window_until = case
          when rl.window_until <= now() then now() + make_interval(secs => greatest(1, p_window_seconds))
          else rl.window_until
        end
  returning hit_count into v_hits;

  return v_hits <= p_max_hits;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer, text) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer, text) to service_role;
