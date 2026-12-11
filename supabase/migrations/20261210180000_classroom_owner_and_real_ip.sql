-- Security fixes from the December 2026 review. Safe to run more than once.
-- Paste into Supabase dashboard -> SQL Editor -> New query -> Run.
-- If any statement fails, nothing is changed.
--
-- 1. Rate limits use the caller's real IP. The first X-Forwarded-For entry is
--    whatever the caller typed, so limits could be dodged by changing it.
--    Cloudflare's cf-connecting-ip comes first now, then the LAST
--    X-Forwarded-For entry (added by the proxy, not the caller).
-- 2. A classroom belongs to the teacher account that made it (or that first
--    opens it with the right PIN while signed in). After that only that
--    account can open the dashboard: no PIN guessing, and nobody else can lock
--    the teacher out with wrong PINs. Wrong PINs are also limited per IP.
-- 3. Class league names: a signed-in learner's name in a class is theirs.
--    Nobody else (signed in or not) can post homework scores under it.
--    Homework posts are limited per IP.
-- Old versions of the app keep working: every function keeps its name,
-- arguments and result.

begin;

-- ---------------------------------------------------------------------------
-- 1. Real client IP for rate limits
-- ---------------------------------------------------------------------------
create or replace function public.request_client_ip()
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  v_headers jsonb := '{}'::jsonb;
  v_xff text;
  v_last text;
begin
  begin
    v_headers := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  exception
    when others then
      v_headers := '{}'::jsonb;
  end;
  v_xff := coalesce(v_headers->>'x-forwarded-for', '');
  -- The last entry is the one the nearest proxy added; earlier ones can be typed by the caller.
  v_last := btrim(split_part(v_xff, ',', greatest(1, array_length(string_to_array(v_xff, ','), 1))));
  return left(btrim(coalesce(
    nullif(btrim(v_headers->>'cf-connecting-ip'), ''),
    nullif(v_last, ''),
    nullif(btrim(v_headers->>'x-real-ip'), ''),
    'anon'
  )), 80);
end;
$$;

revoke all on function public.request_client_ip() from public, anon, authenticated;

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
  v_client  text;
  v_bucket  text;
  v_hits    integer;
begin
  if p_client_key is not null and btrim(p_client_key) <> '' then
    v_client := left(btrim(p_client_key), 80);
  else
    v_client := public.request_client_ip();
  end if;

  if random() < 0.02 then
    delete from public.api_rate_limits where window_until < now();
  end if;

  v_bucket := left(coalesce(nullif(btrim(p_action), ''), 'default'), 40)
    || ':' || coalesce(nullif(v_client, ''), 'anon');

  insert into public.api_rate_limits as rl (bucket_key, hit_count, window_until)
  values (v_bucket, 1, now() + make_interval(secs => greatest(1, p_window_seconds)))
  on conflict (bucket_key) do update
    set hit_count = case when rl.window_until <= now() then 1 else rl.hit_count + 1 end,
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

-- ---------------------------------------------------------------------------
-- 2. Classrooms belong to a teacher account
-- ---------------------------------------------------------------------------
alter table public.classrooms
  add column if not exists owner_id uuid references auth.users (id) on delete set null;
create index if not exists classrooms_owner_idx on public.classrooms (owner_id);

create or replace function public.create_classroom(
  p_class_code        text,
  p_teacher_pin_hash  text,
  p_school_name       text,
  p_class_name        text,
  p_class_band        text,
  p_region_pack       text default 'ng'
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.classrooms;
begin
  if not public.check_rate_limit('create_classroom', 15, 900) then
    return jsonb_build_object('ok', false, 'error', 'Too many classrooms created recently. Please wait a few minutes.');
  end if;
  if p_class_code is null or p_class_code !~ '^CLS-[A-Z0-9]{6}$' then
    return jsonb_build_object('ok', false, 'error', 'Invalid classroom code.');
  end if;
  if p_teacher_pin_hash is null or p_teacher_pin_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('ok', false, 'error', 'Invalid Teacher PIN.');
  end if;
  if char_length(btrim(coalesce(p_school_name, ''))) not between 2 and 120
     or char_length(btrim(coalesce(p_class_name, ''))) not between 2 and 80 then
    return jsonb_build_object('ok', false, 'error', 'Enter both school name and class name.');
  end if;
  if p_class_band not in ('p1_3', 'p4_6', 'jss', 'sss') then
    return jsonb_build_object('ok', false, 'error', 'Unknown class level.');
  end if;

  insert into public.classrooms (class_code, teacher_pin_hash, school_name, class_name, class_band, region_pack, owner_id)
  values (
    p_class_code, p_teacher_pin_hash, btrim(p_school_name), btrim(p_class_name), p_class_band,
    case when p_region_pack in ('ng', 'gh', 'ke', 'global') then p_region_pack else 'ng' end,
    auth.uid()
  )
  returning * into v_row;

  return jsonb_build_object(
    'ok', true,
    'class_code', v_row.class_code,
    'school_name', v_row.school_name,
    'class_name', v_row.class_name,
    'class_band', v_row.class_band,
    'region_pack', v_row.region_pack,
    'created_at', v_row.created_at,
    'owned', v_row.owner_id is not null
  );
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'That classroom code is taken. Please try again.');
end;
$$;

create or replace function public.get_classroom_dashboard(
  p_class_code        text,
  p_teacher_pin_hash  text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class public.classrooms;
  v_summary jsonb;
  v_submissions jsonb;
  v_attempts integer;
  v_uid uuid := auth.uid();
begin
  select * into v_class from public.classrooms c where c.class_code = p_class_code for update;
  if not found then
    if not public.check_rate_limit('class_dashboard_miss', 30, 900) then
      return jsonb_build_object('ok', false, 'error', 'Too many tries. Please wait 15 minutes.');
    end if;
    return jsonb_build_object('ok', false, 'error', 'Wrong classroom code or Teacher PIN.');
  end if;

  if v_class.owner_id is not null then
    -- Owned class: only the teacher's own account opens it. Wrong PINs from
    -- anyone else don't count, so nobody can lock the teacher out.
    if v_uid is distinct from v_class.owner_id then
      return jsonb_build_object(
        'ok', false,
        'code', 'owned',
        'error', 'This class belongs to a teacher account. Sign in with that account to open it.'
      );
    end if;
  else
    if v_class.locked_until is not null and v_class.locked_until > now() then
      return jsonb_build_object('ok', false, 'error', 'Too many wrong PINs. Try again in 15 minutes.');
    end if;

    if v_class.teacher_pin_hash is distinct from p_teacher_pin_hash then
      if not public.check_rate_limit('class_dashboard_pin', 20, 900) then
        return jsonb_build_object('ok', false, 'error', 'Too many tries. Please wait 15 minutes.');
      end if;
      v_attempts := case when v_class.locked_until is not null then 1
                         else v_class.failed_pin_attempts + 1 end;
      update public.classrooms c
         set failed_pin_attempts = v_attempts,
             locked_until = case when v_attempts >= 10 then now() + interval '15 minutes' end
       where c.class_code = p_class_code;
      return jsonb_build_object('ok', false, 'error', 'Wrong classroom code or Teacher PIN.');
    end if;

    -- Right PIN from a signed-in teacher: the class becomes theirs.
    update public.classrooms c
       set failed_pin_attempts = 0, locked_until = null, owner_id = coalesce(v_uid, c.owner_id)
     where c.class_code = p_class_code;
    v_class.owner_id := v_uid;
  end if;

  select jsonb_build_object(
           'submission_count', count(*),
           'avg_accuracy_pct', coalesce(round(avg(d.accuracy_pct))::int, 0),
           'top_weak_topics', coalesce((
             select jsonb_agg(jsonb_build_object('topic', w.topic, 'misses', w.misses)
                              order by w.misses desc, w.topic)
               from (select t as topic, count(*)::int as misses
                       from public.drill_submissions d2, unnest(d2.weak_topics) as t
                      where d2.class_code = p_class_code
                      group by t
                      order by count(*) desc, t
                      limit 5) w
           ), '[]'::jsonb)
         )
    into v_summary
    from public.drill_submissions d
   where d.class_code = p_class_code;

  select coalesce(jsonb_agg(to_jsonb(s) order by s.submitted_at desc), '[]'::jsonb)
    into v_submissions
    from (select d.id, d.receipt_code, d.student_alias, d.drill_title, d.world_id,
                 d.class_band, d.seed, d.score, d.total, d.accuracy_pct,
                 d.duration_sec, d.weak_topics, d.submitted_at
            from public.drill_submissions d
           where d.class_code = p_class_code
           order by d.submitted_at desc
           limit 200) s;

  return jsonb_build_object(
    'ok', true,
    'classroom', jsonb_build_object(
      'class_code', v_class.class_code,
      'school_name', v_class.school_name,
      'class_name', v_class.class_name,
      'class_band', v_class.class_band,
      'region_pack', v_class.region_pack,
      'created_at', v_class.created_at,
      'owned', v_class.owner_id is not null
    ),
    'summary', v_summary,
    'submissions', v_submissions
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. League names belong to the signed-in learner who first used them
-- ---------------------------------------------------------------------------
create table if not exists public.class_aliases (
  class_code  text not null,
  alias_key   text not null,
  owner_id    uuid not null references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (class_code, alias_key)
);
alter table public.class_aliases enable row level security;
revoke all on table public.class_aliases from public, anon, authenticated;

alter table public.drill_submissions
  add column if not exists submitted_by uuid references auth.users (id) on delete set null;

create or replace function public.submit_drill_result(
  p_class_code     text,
  p_receipt_code   text,
  p_student_alias  text,
  p_drill_title    text,
  p_world_id       text,
  p_class_band     text,
  p_seed           integer,
  p_score          integer,
  p_total          integer,
  p_accuracy_pct   integer,
  p_duration_sec   integer,
  p_weak_topics    text[] default '{}'
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_topics text[];
  v_receipt text := left(btrim(coalesce(p_receipt_code, '')), 40);
  v_alias text := left(coalesce(nullif(btrim(p_student_alias), ''), 'Learner'), 60);
  v_alias_key text;
  v_uid uuid := auth.uid();
  v_owner uuid;
begin
  if not exists (select 1 from public.classrooms c where c.class_code = p_class_code) then
    return jsonb_build_object('ok', false, 'error', 'Classroom not found.');
  end if;

  -- Same receipt already recorded: report the existing submission.
  select d.id into v_id from public.drill_submissions d
   where d.class_code = p_class_code and d.receipt_code = v_receipt
   order by d.submitted_at
   limit 1;
  if v_id is not null then
    return jsonb_build_object('ok', true, 'submission_id', v_id);
  end if;

  if not public.check_rate_limit('submit_drill', 60, 3600) then
    return jsonb_build_object('ok', false, 'error', 'Too many homework results sent. Please wait a little and try again.');
  end if;

  -- The league groups names by their first 24 letters, case ignored.
  v_alias_key := lower(left(v_alias, 24));
  select a.owner_id into v_owner from public.class_aliases a
   where a.class_code = p_class_code and a.alias_key = v_alias_key;
  if v_owner is not null and v_owner is distinct from v_uid then
    return jsonb_build_object(
      'ok', false,
      'code', 'name_taken',
      'error', 'Someone in this class already uses that name. Add your surname or an initial and send again.'
    );
  end if;
  if v_owner is null and v_uid is not null and v_alias_key <> 'learner' then
    insert into public.class_aliases (class_code, alias_key, owner_id)
    values (p_class_code, v_alias_key, v_uid)
    on conflict do nothing;
  end if;

  select coalesce(array_agg(left(t, 80)), '{}')
    into v_topics
    from (select distinct t from unnest(coalesce(p_weak_topics, '{}')) as t
          where t is not null and btrim(t) <> '' limit 8) s;

  insert into public.drill_submissions (
    class_code, receipt_code, student_alias, drill_title, world_id, class_band,
    seed, score, total, accuracy_pct, duration_sec, weak_topics, submitted_by
  ) values (
    p_class_code,
    v_receipt,
    v_alias,
    left(coalesce(nullif(btrim(p_drill_title), ''), 'Homework Drill'), 120),
    p_world_id, p_class_band, coalesce(p_seed, 0),
    p_score, p_total, greatest(0, least(100, coalesce(p_accuracy_pct, 0))),
    greatest(0, coalesce(p_duration_sec, 0)),
    v_topics,
    v_uid
  )
  returning id into v_id;

  return jsonb_build_object('ok', true, 'submission_id', v_id);
exception
  when unique_violation then
    select d.id into v_id from public.drill_submissions d
     where d.class_code = p_class_code and d.receipt_code = v_receipt limit 1;
    return jsonb_build_object('ok', true, 'submission_id', v_id);
  when check_violation or not_null_violation then
    return jsonb_build_object('ok', false, 'error', 'Submission data was not valid.');
end;
$$;

revoke all on function public.create_classroom(text, text, text, text, text, text) from public;
revoke all on function public.submit_drill_result(text, text, text, text, text, text, integer, integer, integer, integer, integer, text[]) from public;
revoke all on function public.get_classroom_dashboard(text, text) from public;
grant execute on function public.create_classroom(text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.submit_drill_result(text, text, text, text, text, text, integer, integer, integer, integer, integer, text[]) to anon, authenticated;
grant execute on function public.get_classroom_dashboard(text, text) to anon, authenticated;

commit;
