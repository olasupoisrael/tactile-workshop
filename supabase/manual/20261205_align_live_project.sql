-- One-off upgrade for the LIVE SabiMaths Supabase project (2026-12-05).
--
-- The live database was set up by hand before supabase/migrations existed.
-- This brings it in line with those migrations without touching any data:
--   * locks the classroom tables so only the app's functions can reach them
--   * adds the wrong-PIN lockout columns
--   * stops one drill receipt from being counted twice
--   * replaces the three classroom functions with the versions in the repo
--
-- Run it once: Supabase dashboard -> SQL Editor -> New query -> paste -> Run.
-- It is safe to run again. If any statement fails, nothing is changed.

begin;

-- 1. Only the app's functions may touch these tables (no direct reads or writes
--    with the public key). The functions run as their owner, so they still work.
alter table public.classrooms enable row level security;
alter table public.drill_submissions enable row level security;
revoke all on public.classrooms from anon, authenticated;
revoke all on public.drill_submissions from anon, authenticated;

-- The old Sync Code table is no longer used by the app. Lock it too; its data
-- stays where it is.
do $$
begin
  if to_regclass('public.cloud_backups') is not null then
    execute 'alter table public.cloud_backups enable row level security';
    execute 'revoke all on public.cloud_backups from anon, authenticated';
  end if;
end $$;

-- 2. Columns the repo has that the live project lacks.
alter table public.classrooms add column if not exists failed_pin_attempts integer not null default 0;
alter table public.classrooms add column if not exists locked_until timestamptz;
alter table public.user_accounts add column if not exists created_at timestamptz not null default now();

-- 3. One row per drill receipt. Skipped (with a notice) if duplicates already
--    exist, so no rows are ever deleted; the new submit function avoids new
--    duplicates either way.
do $$
begin
  if exists (
    select 1 from pg_constraint
     where conrelid = 'public.drill_submissions'::regclass and contype = 'u'
  ) or exists (
    select 1 from pg_indexes
     where schemaname = 'public' and indexname = 'drill_submissions_class_receipt_key'
  ) then
    null;
  elsif exists (
    select 1 from public.drill_submissions
     group by class_code, receipt_code having count(*) > 1
  ) then
    raise notice 'Duplicate drill receipts found: unique index not added.';
  else
    create unique index drill_submissions_class_receipt_key
      on public.drill_submissions (class_code, receipt_code);
  end if;
end $$;

create index if not exists drill_submissions_class_time_idx
  on public.drill_submissions (class_code, submitted_at desc);

-- 4. Replace the classroom functions. Dropped first because CREATE OR REPLACE
--    cannot change a function's return type.
drop function if exists public.create_classroom(text, text, text, text, text, text);
drop function if exists public.submit_drill_result(text, text, text, text, text, text, integer, integer, integer, integer, integer, text[]);
drop function if exists public.get_classroom_dashboard(text, text);

-- ---------------------------------------------------------------------------
-- create_classroom
-- ---------------------------------------------------------------------------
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

  insert into public.classrooms (class_code, teacher_pin_hash, school_name, class_name, class_band, region_pack)
  values (
    p_class_code, p_teacher_pin_hash, btrim(p_school_name), btrim(p_class_name), p_class_band,
    case when p_region_pack in ('ng', 'gh', 'ke', 'global') then p_region_pack else 'ng' end
  )
  returning * into v_row;

  return jsonb_build_object(
    'ok', true,
    'class_code', v_row.class_code,
    'school_name', v_row.school_name,
    'class_name', v_row.class_name,
    'class_band', v_row.class_band,
    'region_pack', v_row.region_pack,
    'created_at', v_row.created_at
  );
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'That classroom code is taken. Please try again.');
end;
$$;

-- ---------------------------------------------------------------------------
-- submit_drill_result
-- ---------------------------------------------------------------------------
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

  select coalesce(array_agg(left(t, 80)), '{}')
    into v_topics
    from (select distinct t from unnest(coalesce(p_weak_topics, '{}')) as t
          where t is not null and btrim(t) <> '' limit 8) s;

  insert into public.drill_submissions (
    class_code, receipt_code, student_alias, drill_title, world_id, class_band,
    seed, score, total, accuracy_pct, duration_sec, weak_topics
  ) values (
    p_class_code,
    v_receipt,
    left(coalesce(nullif(btrim(p_student_alias), ''), 'Learner'), 60),
    left(coalesce(nullif(btrim(p_drill_title), ''), 'Homework Drill'), 120),
    p_world_id, p_class_band, coalesce(p_seed, 0),
    p_score, p_total, greatest(0, least(100, coalesce(p_accuracy_pct, 0))),
    greatest(0, coalesce(p_duration_sec, 0)),
    v_topics
  )
  returning id into v_id;

  return jsonb_build_object('ok', true, 'submission_id', v_id);
exception
  when unique_violation then
    -- Two copies of the same receipt arrived at once; the other one won.
    select d.id into v_id from public.drill_submissions d
     where d.class_code = p_class_code and d.receipt_code = v_receipt limit 1;
    return jsonb_build_object('ok', true, 'submission_id', v_id);
  when check_violation or not_null_violation then
    return jsonb_build_object('ok', false, 'error', 'Submission data was not valid.');
end;
$$;

-- ---------------------------------------------------------------------------
-- get_classroom_dashboard
-- Ten wrong PINs in a row lock the classroom for 15 minutes, so a 4-digit
-- PIN cannot be guessed by brute force.
-- ---------------------------------------------------------------------------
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
begin
  select * into v_class from public.classrooms c where c.class_code = p_class_code for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Wrong classroom code or Teacher PIN.');
  end if;

  if v_class.locked_until is not null and v_class.locked_until > now() then
    return jsonb_build_object('ok', false, 'error', 'Too many wrong PINs. Try again in 15 minutes.');
  end if;

  if v_class.teacher_pin_hash is distinct from p_teacher_pin_hash then
    -- Start counting afresh once an earlier lock has run out.
    v_attempts := case when v_class.locked_until is not null then 1
                       else v_class.failed_pin_attempts + 1 end;
    update public.classrooms c
       set failed_pin_attempts = v_attempts,
           locked_until = case when v_attempts >= 10 then now() + interval '15 minutes' end
     where c.class_code = p_class_code;
    return jsonb_build_object('ok', false, 'error', 'Wrong classroom code or Teacher PIN.');
  end if;

  if v_class.failed_pin_attempts <> 0 or v_class.locked_until is not null then
    update public.classrooms c
       set failed_pin_attempts = 0, locked_until = null
     where c.class_code = p_class_code;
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
      'created_at', v_class.created_at
    ),
    'summary', v_summary,
    'submissions', v_submissions
  );
end;
$$;

revoke all on function public.create_classroom(text, text, text, text, text, text) from public;
revoke all on function public.submit_drill_result(text, text, text, text, text, text, integer, integer, integer, integer, integer, text[]) from public;
revoke all on function public.get_classroom_dashboard(text, text) from public;
grant execute on function public.create_classroom(text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.submit_drill_result(text, text, text, text, text, text, integer, integer, integer, integer, integer, text[]) to anon, authenticated;
grant execute on function public.get_classroom_dashboard(text, text) to anon, authenticated;

commit;
