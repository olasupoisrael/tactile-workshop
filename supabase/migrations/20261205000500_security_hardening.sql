-- Security hardening for SabiMaths (2026-12-05):
-- 1. Revoke excess direct table privileges (including TRUNCATE/DELETE) from
--    anon & authenticated on RPC-only tables and user_accounts, and enforce
--    the 1 MB payload cap check constraint on user_accounts.
-- 2. Retire deprecated public cloud_backups RPCs (load_cloud_backup / save_cloud_backup).
-- 3. Add a sliding-window Postgres rate limiter (public.api_rate_limits +
--    public.check_rate_limit) callable by SECURITY DEFINER RPCs and instant-auth.
-- 4. Require a secret per-submission unlock_token for Study Pods anti-peeking,
--    verify score == count(true) in per_question_results, and rate-limit public writes.

-- ---------------------------------------------------------------------------
-- 1. Lock down direct table privileges & enforce user_accounts payload cap
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 2. Retire legacy Sync Code RPCs on live database (keep existing rows intact)
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 3. Sliding-window Postgres rate limiter
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 4. Classroom & Study Pods write rate limits + Study Pods unlock_token
-- ---------------------------------------------------------------------------
alter table public.pod_submissions
  add column if not exists unlock_token text not null
    default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');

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
  if not public.check_rate_limit('submit_drill_result', 180, 900) then
    return jsonb_build_object('ok', false, 'error', 'Too many submissions right now. Try again shortly.');
  end if;
  if not exists (select 1 from public.classrooms c where c.class_code = p_class_code) then
    return jsonb_build_object('ok', false, 'error', 'Classroom not found.');
  end if;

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
    select d.id into v_id from public.drill_submissions d
     where d.class_code = p_class_code and d.receipt_code = v_receipt limit 1;
    return jsonb_build_object('ok', true, 'submission_id', v_id);
  when check_violation or not_null_violation then
    return jsonb_build_object('ok', false, 'error', 'Submission data was not valid.');
end;
$$;

create or replace function public.create_study_pod(
  p_pod_code       text,
  p_pod_name       text,
  p_class_band     text,
  p_creator_alias  text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code  text := upper(btrim(coalesce(p_pod_code, '')));
  v_name  text := btrim(coalesce(p_pod_name, ''));
  v_alias text := left(coalesce(nullif(btrim(p_creator_alias), ''), 'Learner'), 24);
  v_row   public.study_pods;
begin
  if not public.check_rate_limit('create_study_pod', 20, 900) then
    return jsonb_build_object('ok', false, 'error', 'Too many Study Pods created recently. Please wait a few minutes.');
  end if;
  if v_code !~ '^POD-[A-Z0-9]{6}$' then
    return jsonb_build_object('ok', false, 'error', 'Pod code must look like POD-XXXXXX.');
  end if;
  if char_length(v_name) not between 2 and 40 then
    return jsonb_build_object('ok', false, 'error', 'Enter a Pod name (2 to 40 characters).');
  end if;
  if p_class_band not in ('p1_3', 'p4_6', 'jss', 'sss') then
    return jsonb_build_object('ok', false, 'error', 'Unknown class level.');
  end if;

  insert into public.study_pods (pod_code, pod_name, class_band, created_by_alias)
  values (v_code, v_name, p_class_band, v_alias)
  returning * into v_row;

  return jsonb_build_object(
    'ok', true,
    'pod', jsonb_build_object(
      'pod_code', v_row.pod_code,
      'pod_name', v_row.pod_name,
      'class_band', v_row.class_band,
      'created_by_alias', v_row.created_by_alias,
      'created_at', v_row.created_at,
      'last_activity_at', v_row.last_activity_at
    )
  );
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'That Pod code is already taken. Please try again.');
end;
$$;

create or replace function public.create_pod_challenge(
  p_pod_code        text,
  p_title           text,
  p_world_id        text,
  p_class_band      text,
  p_topic_id        text default '',
  p_question_count  integer default 5,
  p_seed            integer default 1001,
  p_timer_minutes   integer default 0,
  p_creator_alias   text default 'Learner'
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code  text := upper(btrim(coalesce(p_pod_code, '')));
  v_title text := left(coalesce(nullif(btrim(p_title), ''), 'Pod Maths Challenge'), 60);
  v_alias text := left(coalesce(nullif(btrim(p_creator_alias), ''), 'Learner'), 24);
  v_topic text := left(btrim(coalesce(p_topic_id, '')), 60);
  v_count integer;
  v_row   public.pod_challenges;
begin
  if not public.check_rate_limit('create_pod_challenge', 40, 900) then
    return jsonb_build_object('ok', false, 'error', 'Too many challenges posted recently. Please wait a few minutes.');
  end if;
  if not exists (select 1 from public.study_pods p where p.pod_code = v_code) then
    return jsonb_build_object('ok', false, 'error', 'Study Pod not found.');
  end if;
  if p_world_id not in ('motor-park', 'market', 'football', 'workshop', 'solar-lab', 'tailor', 'clinic', 'exam-hall') then
    return jsonb_build_object('ok', false, 'error', 'Invalid world.');
  end if;
  if p_class_band not in ('p1_3', 'p4_6', 'jss', 'sss') then
    return jsonb_build_object('ok', false, 'error', 'Invalid class level.');
  end if;
  if p_question_count not in (5, 8, 10, 15) then
    return jsonb_build_object('ok', false, 'error', 'Question count must be 5, 8, 10, or 15.');
  end if;
  if p_timer_minutes not in (0, 10, 15) then
    return jsonb_build_object('ok', false, 'error', 'Timer must be 0, 10, or 15 minutes.');
  end if;
  if p_seed is null or p_seed not between 1 and 999999 then
    return jsonb_build_object('ok', false, 'error', 'Invalid seed.');
  end if;

  select count(*)::int into v_count from public.pod_challenges c where c.pod_code = v_code;
  if v_count >= 200 then
    return jsonb_build_object('ok', false, 'error', 'This Pod has reached the 200-challenge limit.');
  end if;

  insert into public.pod_challenges (
    pod_code, title, world_id, class_band, topic_id,
    question_count, seed, timer_minutes, created_by_alias
  ) values (
    v_code, v_title, p_world_id, p_class_band, v_topic,
    p_question_count::smallint, p_seed, p_timer_minutes::smallint, v_alias
  )
  returning * into v_row;

  update public.study_pods set last_activity_at = now() where pod_code = v_code;

  return jsonb_build_object(
    'ok', true,
    'challenge', jsonb_build_object(
      'id', v_row.id,
      'pod_code', v_row.pod_code,
      'title', v_row.title,
      'world_id', v_row.world_id,
      'class_band', v_row.class_band,
      'topic_id', v_row.topic_id,
      'question_count', v_row.question_count,
      'seed', v_row.seed,
      'timer_minutes', v_row.timer_minutes,
      'created_by_alias', v_row.created_by_alias,
      'created_at', v_row.created_at
    )
  );
end;
$$;

drop function if exists public.submit_pod_attempt(uuid, text, integer, integer, integer, boolean[], text[], text);

create or replace function public.submit_pod_attempt(
  p_challenge_id          uuid,
  p_member_alias          text,
  p_score                 integer,
  p_total                 integer,
  p_duration_sec          integer,
  p_per_question_results  boolean[],
  p_weak_topics           text[] default '{}',
  p_receipt_code          text default 'POD-REC',
  p_unlock_token          text default ''
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_chal    public.pod_challenges;
  v_alias   text := left(coalesce(nullif(btrim(p_member_alias), ''), 'Learner'), 24);
  v_key     text := lower(v_alias);
  v_receipt text := left(coalesce(nullif(btrim(p_receipt_code), ''), 'POD-REC'), 40);
  v_raw_tok text := btrim(coalesce(p_unlock_token, ''));
  v_token   text;
  v_topics  text[];
  v_count   integer;
  v_sub     public.pod_submissions;
  v_all     jsonb;
begin
  if not public.check_rate_limit('submit_pod_attempt', 120, 900) then
    return jsonb_build_object('ok', false, 'error', 'Too many submissions right now. Please wait a minute.');
  end if;

  select * into v_chal from public.pod_challenges c where c.id = p_challenge_id;
  if v_chal.id is null then
    return jsonb_build_object('ok', false, 'error', 'Challenge not found.');
  end if;
  if p_total is null or p_total <> v_chal.question_count or p_score is null or p_score < 0 or p_score > p_total then
    return jsonb_build_object('ok', false, 'error', 'Invalid score payload.');
  end if;
  if coalesce(array_length(p_per_question_results, 1), 0) <> p_total then
    return jsonb_build_object('ok', false, 'error', 'Per-question results length mismatch.');
  end if;
  if (select count(*)::int from unnest(p_per_question_results) as b where b) <> p_score then
    return jsonb_build_object('ok', false, 'error', 'Score does not match per-question results.');
  end if;

  if v_raw_tok ~ '^[A-Za-z0-9_-]{16,64}$' then
    v_token := v_raw_tok;
  else
    v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  end if;

  select * into v_sub from public.pod_submissions s
   where s.challenge_id = p_challenge_id and s.member_key = v_key
   limit 1;

  if v_sub.id is null then
    select count(*)::int into v_count from public.pod_submissions s where s.challenge_id = p_challenge_id;
    if v_count >= 60 then
      return jsonb_build_object('ok', false, 'error', 'This challenge has reached 60 submissions.');
    end if;

    select coalesce(array_agg(left(t, 60)), '{}')
      into v_topics
      from (select distinct t from unnest(coalesce(p_weak_topics, '{}')) as t
            where t is not null and btrim(t) <> '' limit 8) q;

    insert into public.pod_submissions (
      challenge_id, pod_code, member_alias, member_key, unlock_token,
      score, total, duration_sec, per_question_results, weak_topics, receipt_code
    ) values (
      p_challenge_id, v_chal.pod_code, v_alias, v_key, v_token,
      p_score::smallint, p_total::smallint,
      greatest(0, least(7200, coalesce(p_duration_sec, 0))),
      p_per_question_results, v_topics, v_receipt
    )
    returning * into v_sub;

    update public.study_pods set last_activity_at = now() where pod_code = v_chal.pod_code;
  elsif v_raw_tok = '' or v_sub.unlock_token <> v_raw_tok then
    return jsonb_build_object(
      'ok', false,
      'error', 'Someone in this Pod already submitted as "' || v_sub.member_alias
        || '". Add your surname initial (e.g. ' || left(v_sub.member_alias, 18) || ' B) and sync again.'
    );
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'member_alias', s.member_alias,
    'score', s.score,
    'total', s.total,
    'duration_sec', s.duration_sec,
    'per_question_results', s.per_question_results,
    'weak_topics', s.weak_topics,
    'receipt_code', s.receipt_code,
    'submitted_at', s.submitted_at
  ) order by s.score desc, s.duration_sec asc, s.submitted_at asc), '[]'::jsonb)
    into v_all
    from public.pod_submissions s
   where s.challenge_id = p_challenge_id;

  return jsonb_build_object(
    'ok', true,
    'unlock_token', v_sub.unlock_token,
    'submission', jsonb_build_object(
      'id', v_sub.id,
      'member_alias', v_sub.member_alias,
      'score', v_sub.score,
      'total', v_sub.total,
      'duration_sec', v_sub.duration_sec,
      'per_question_results', v_sub.per_question_results,
      'weak_topics', v_sub.weak_topics,
      'receipt_code', v_sub.receipt_code,
      'submitted_at', v_sub.submitted_at
    ),
    'submissions', v_all
  );
end;
$$;

drop function if exists public.get_pod_challenge_results(uuid, text);

create or replace function public.get_pod_challenge_results(
  p_challenge_id  uuid,
  p_viewer_alias  text default '',
  p_unlock_token  text default ''
) returns jsonb
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  v_chal     public.pod_challenges;
  v_key      text := lower(left(btrim(coalesce(p_viewer_alias, '')), 24));
  v_token    text := btrim(coalesce(p_unlock_token, ''));
  v_unlocked boolean := false;
  v_count    integer := 0;
  v_aliases  text[];
  v_subs     jsonb;
begin
  select * into v_chal from public.pod_challenges c where c.id = p_challenge_id;
  if v_chal.id is null then
    return jsonb_build_object('ok', false, 'error', 'Challenge not found.');
  end if;

  if v_key <> '' and v_token <> '' then
    select exists(
      select 1 from public.pod_submissions s
       where s.challenge_id = p_challenge_id
         and s.member_key = v_key
         and s.unlock_token = v_token
    ) into v_unlocked;
  end if;

  select count(*)::int,
         coalesce(array_agg(s.member_alias order by s.submitted_at asc), '{}')
    into v_count, v_aliases
    from public.pod_submissions s
   where s.challenge_id = p_challenge_id;

  if not v_unlocked then
    return jsonb_build_object(
      'ok', true,
      'unlocked', false,
      'submission_count', v_count,
      'submitted_aliases', v_aliases
    );
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'member_alias', s.member_alias,
    'score', s.score,
    'total', s.total,
    'duration_sec', s.duration_sec,
    'per_question_results', s.per_question_results,
    'weak_topics', s.weak_topics,
    'receipt_code', s.receipt_code,
    'submitted_at', s.submitted_at
  ) order by s.score desc, s.duration_sec asc, s.submitted_at asc), '[]'::jsonb)
    into v_subs
    from public.pod_submissions s
   where s.challenge_id = p_challenge_id;

  return jsonb_build_object(
    'ok', true,
    'unlocked', true,
    'submission_count', v_count,
    'submitted_aliases', v_aliases,
    'submissions', v_subs
  );
end;
$$;

revoke all on function public.create_classroom(text, text, text, text, text, text) from public;
revoke all on function public.submit_drill_result(text, text, text, text, text, text, integer, integer, integer, integer, integer, text[]) from public;
revoke all on function public.create_study_pod(text, text, text, text) from public;
revoke all on function public.create_pod_challenge(text, text, text, text, text, integer, integer, integer, text) from public;
revoke all on function public.submit_pod_attempt(uuid, text, integer, integer, integer, boolean[], text[], text, text) from public;
revoke all on function public.get_pod_challenge_results(uuid, text, text) from public;

grant execute on function public.create_classroom(text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.submit_drill_result(text, text, text, text, text, text, integer, integer, integer, integer, integer, text[]) to anon, authenticated;
grant execute on function public.create_study_pod(text, text, text, text) to anon, authenticated;
grant execute on function public.create_pod_challenge(text, text, text, text, text, integer, integer, integer, text) to anon, authenticated;
grant execute on function public.submit_pod_attempt(uuid, text, integer, integer, integer, boolean[], text[], text, text) to anon, authenticated;
grant execute on function public.get_pod_challenge_results(uuid, text, text) to anon, authenticated;
