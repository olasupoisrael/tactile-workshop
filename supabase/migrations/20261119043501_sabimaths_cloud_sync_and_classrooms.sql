-- Teacher classrooms (CLS-XXXXXX) and homework drill submissions.
-- The browser never touches these tables directly. src/lib/supabase-cloud.ts
-- calls the SECURITY DEFINER functions below through /rest/v1/rpc with the
-- public key, and table access is revoked from anon and authenticated.
--
-- Teacher PINs are never stored. The client sends
-- sha256("sabimaths-v4:<CLASS CODE>:<pin>") as a 64-char hex string.

create table if not exists public.classrooms (
  class_code        text primary key check (class_code ~ '^CLS-[A-Z0-9]{6}$'),
  teacher_pin_hash  text not null check (teacher_pin_hash ~ '^[0-9a-f]{64}$'),
  school_name       text not null check (char_length(school_name) between 2 and 120),
  class_name        text not null check (char_length(class_name) between 2 and 80),
  class_band        text not null check (class_band in ('p1_3', 'p4_6', 'jss', 'sss')),
  region_pack       text not null default 'ng' check (region_pack in ('ng', 'gh', 'ke', 'global')),
  failed_pin_attempts integer not null default 0,
  locked_until      timestamptz,
  created_at        timestamptz not null default now()
);

create table if not exists public.drill_submissions (
  id             uuid primary key default gen_random_uuid(),
  class_code     text not null references public.classrooms (class_code) on delete cascade,
  receipt_code   text not null check (char_length(receipt_code) between 4 and 40),
  student_alias  text not null check (char_length(student_alias) between 1 and 60),
  drill_title    text not null check (char_length(drill_title) between 1 and 120),
  world_id       text not null check (world_id in (
                   'motor-park', 'market', 'football', 'workshop',
                   'solar-lab', 'tailor', 'clinic', 'exam-hall')),
  class_band     text not null check (class_band in ('p1_3', 'p4_6', 'jss', 'sss')),
  seed           integer not null,
  score          integer not null check (score >= 0),
  total          integer not null check (total between 1 and 50 and score <= total),
  accuracy_pct   integer not null check (accuracy_pct between 0 and 100),
  duration_sec   integer not null check (duration_sec >= 0),
  weak_topics    text[] not null default '{}',
  submitted_at   timestamptz not null default now(),
  -- A receipt is deterministic for a given attempt, so re-sending it is a no-op.
  unique (class_code, receipt_code)
);

create index if not exists drill_submissions_class_time_idx
  on public.drill_submissions (class_code, submitted_at desc);

alter table public.classrooms enable row level security;
alter table public.drill_submissions enable row level security;
revoke all on public.classrooms from anon, authenticated;
revoke all on public.drill_submissions from anon, authenticated;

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

-- Weekly class league: a public, read-only leaderboard per classroom built from
-- homework drill submissions in the current week (Monday 00:00 West Africa
-- Time). It shows only the alias each pupil typed and their points, so it is
-- safe for children. Points = questions right, plus a 5-point bonus for each
-- drill finished, so effort counts as well as accuracy.

create or replace function public.get_class_league(
  p_class_code text
) returns jsonb
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  v_week_start timestamptz;
  v_rows jsonb;
begin
  if p_class_code is null or p_class_code !~ '^CLS-[A-Z0-9]{6}$' then
    return jsonb_build_object('ok', false, 'error', 'Invalid classroom code.');
  end if;
  if not exists (select 1 from public.classrooms c where c.class_code = p_class_code) then
    return jsonb_build_object('ok', false, 'error', 'Classroom not found.');
  end if;

  v_week_start := date_trunc('week', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos';

  select coalesce(jsonb_agg(r order by r.points desc, r.drills desc, r.alias), '[]'::jsonb)
    into v_rows
    from (
      select left(d.student_alias, 24) as alias,
             sum(d.score)::int + 5 * count(*)::int as points,
             count(*)::int as drills
        from public.drill_submissions d
       where d.class_code = p_class_code
         and d.submitted_at >= v_week_start
       group by left(d.student_alias, 24)
       order by points desc
       limit 30
    ) r;

  return jsonb_build_object(
    'ok', true,
    'week_start', v_week_start,
    'rows', v_rows
  );
end;
$$;

revoke all on function public.get_class_league(text) from public;
grant execute on function public.get_class_league(text) to anon, authenticated;
