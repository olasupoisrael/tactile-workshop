-- Study Pods (POD-XXXXXX): WhatsApp-hybrid peer challenge groups for SabiMaths.
-- Direct anon/authenticated table access is blocked via RLS (zero policies);
-- every read and write goes through the SECURITY DEFINER RPCs below.

create table if not exists public.study_pods (
  pod_code          text primary key check (pod_code ~ '^POD-[A-Z0-9]{6}$'),
  pod_name          text not null check (char_length(pod_name) between 2 and 40),
  class_band        text not null check (class_band in ('p1_3', 'p4_6', 'jss', 'sss')),
  created_by_alias  text not null check (char_length(created_by_alias) between 1 and 24),
  created_at        timestamptz not null default now(),
  last_activity_at  timestamptz not null default now()
);

create table if not exists public.pod_challenges (
  id                uuid primary key default gen_random_uuid(),
  pod_code          text not null references public.study_pods (pod_code) on delete cascade,
  title             text not null check (char_length(title) between 2 and 60),
  world_id          text not null check (world_id in (
                      'motor-park', 'market', 'football', 'workshop',
                      'solar-lab', 'tailor', 'clinic', 'exam-hall')),
  class_band        text not null check (class_band in ('p1_3', 'p4_6', 'jss', 'sss')),
  topic_id          text not null default '',
  question_count    smallint not null check (question_count in (5, 8, 10, 15)),
  seed              integer not null check (seed between 1 and 999999),
  timer_minutes     smallint not null default 0 check (timer_minutes in (0, 10, 15)),
  created_by_alias  text not null check (char_length(created_by_alias) between 1 and 24),
  created_at        timestamptz not null default now()
);

create index if not exists pod_challenges_pod_time_idx
  on public.pod_challenges (pod_code, created_at desc);

create table if not exists public.pod_submissions (
  id                    uuid primary key default gen_random_uuid(),
  challenge_id          uuid not null references public.pod_challenges (id) on delete cascade,
  pod_code              text not null references public.study_pods (pod_code) on delete cascade,
  member_alias          text not null check (char_length(member_alias) between 1 and 24),
  member_key            text not null check (char_length(member_key) between 1 and 24),
  score                 smallint not null check (score >= 0),
  total                 smallint not null check (total between 1 and 20 and score <= total),
  duration_sec          integer not null default 0 check (duration_sec between 0 and 7200),
  per_question_results  boolean[] not null,
  weak_topics           text[] not null default '{}',
  receipt_code          text not null check (char_length(receipt_code) between 4 and 40),
  submitted_at          timestamptz not null default now(),
  unique (challenge_id, member_key)
);

create index if not exists pod_submissions_challenge_idx
  on public.pod_submissions (challenge_id, score desc, duration_sec asc);

create index if not exists pod_submissions_pod_idx
  on public.pod_submissions (pod_code, submitted_at desc);

alter table public.study_pods enable row level security;
alter table public.pod_challenges enable row level security;
alter table public.pod_submissions enable row level security;
revoke all on public.study_pods, public.pod_challenges, public.pod_submissions from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- create_study_pod
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- create_pod_challenge
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- submit_pod_attempt
-- ---------------------------------------------------------------------------
create or replace function public.submit_pod_attempt(
  p_challenge_id          uuid,
  p_member_alias          text,
  p_score                 integer,
  p_total                 integer,
  p_duration_sec          integer,
  p_per_question_results  boolean[],
  p_weak_topics           text[] default '{}',
  p_receipt_code          text default 'POD-REC'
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
  v_topics  text[];
  v_count   integer;
  v_sub     public.pod_submissions;
  v_all     jsonb;
begin
  select * into v_chal from public.pod_challenges c where c.id = p_challenge_id;
  if v_chal.id is null then
    return jsonb_build_object('ok', false, 'error', 'Challenge not found.');
  end if;
  if p_total is null or p_total not between 1 and 20 or p_score is null or p_score < 0 or p_score > p_total then
    return jsonb_build_object('ok', false, 'error', 'Invalid score payload.');
  end if;
  if coalesce(array_length(p_per_question_results, 1), 0) <> p_total then
    return jsonb_build_object('ok', false, 'error', 'Per-question results length mismatch.');
  end if;

  -- Idempotent if this member already submitted on this challenge.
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
      challenge_id, pod_code, member_alias, member_key,
      score, total, duration_sec, per_question_results, weak_topics, receipt_code
    ) values (
      p_challenge_id, v_chal.pod_code, v_alias, v_key,
      p_score::smallint, p_total::smallint,
      greatest(0, least(7200, coalesce(p_duration_sec, 0))),
      p_per_question_results, v_topics, v_receipt
    )
    returning * into v_sub;

    update public.study_pods set last_activity_at = now() where pod_code = v_chal.pod_code;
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

-- ---------------------------------------------------------------------------
-- get_pod_detail
-- ---------------------------------------------------------------------------
create or replace function public.get_pod_detail(
  p_pod_code text
) returns jsonb
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  v_code       text := upper(btrim(coalesce(p_pod_code, '')));
  v_pod        public.study_pods;
  v_challenges jsonb;
  v_standings  jsonb;
begin
  if v_code !~ '^POD-[A-Z0-9]{6}$' then
    return jsonb_build_object('ok', false, 'error', 'Pod code must look like POD-XXXXXX.');
  end if;

  select * into v_pod from public.study_pods p where p.pod_code = v_code;
  if v_pod.pod_code is null then
    return jsonb_build_object('ok', false, 'error', 'Study Pod not found.');
  end if;

  select coalesce(jsonb_agg(c_row order by c_row.created_at desc), '[]'::jsonb)
    into v_challenges
    from (
      select
        c.id,
        c.pod_code,
        c.title,
        c.world_id,
        c.class_band,
        c.topic_id,
        c.question_count,
        c.seed,
        c.timer_minutes,
        c.created_by_alias,
        c.created_at,
        (select count(*)::int from public.pod_submissions s where s.challenge_id = c.id) as submission_count,
        coalesce((select array_agg(s.member_alias order by s.submitted_at asc)
                    from public.pod_submissions s where s.challenge_id = c.id), '{}') as submitted_aliases
      from public.pod_challenges c
      where c.pod_code = v_code
      order by c.created_at desc
      limit 25
    ) c_row;

  select coalesce(jsonb_agg(st order by st.total_score desc, st.accuracy_pct desc, st.member_alias asc), '[]'::jsonb)
    into v_standings
    from (
      select
        max(s.member_alias) as member_alias,
        count(*)::int as challenges_played,
        sum(s.score)::int as total_score,
        sum(s.total)::int as total_questions,
        case when sum(s.total) > 0 then round((sum(s.score)::numeric / sum(s.total)::numeric) * 100)::int else 0 end as accuracy_pct
      from public.pod_submissions s
      where s.pod_code = v_code
      group by s.member_key
      limit 30
    ) st;

  return jsonb_build_object(
    'ok', true,
    'pod', jsonb_build_object(
      'pod_code', v_pod.pod_code,
      'pod_name', v_pod.pod_name,
      'class_band', v_pod.class_band,
      'created_by_alias', v_pod.created_by_alias,
      'created_at', v_pod.created_at,
      'last_activity_at', v_pod.last_activity_at
    ),
    'challenges', v_challenges,
    'standings', v_standings
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- get_pod_challenge_results (anti-peeking enforced on the server)
-- ---------------------------------------------------------------------------
create or replace function public.get_pod_challenge_results(
  p_challenge_id  uuid,
  p_viewer_alias  text default ''
) returns jsonb
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  v_chal     public.pod_challenges;
  v_key      text := lower(left(btrim(coalesce(p_viewer_alias, '')), 24));
  v_unlocked boolean := false;
  v_count    integer := 0;
  v_aliases  text[];
  v_subs     jsonb;
begin
  select * into v_chal from public.pod_challenges c where c.id = p_challenge_id;
  if v_chal.id is null then
    return jsonb_build_object('ok', false, 'error', 'Challenge not found.');
  end if;

  if v_key <> '' then
    select exists(
      select 1 from public.pod_submissions s
       where s.challenge_id = p_challenge_id and s.member_key = v_key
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

grant execute on function public.create_study_pod(text, text, text, text) to anon, authenticated;
grant execute on function public.create_pod_challenge(text, text, text, text, text, integer, integer, integer, text) to anon, authenticated;
grant execute on function public.submit_pod_attempt(uuid, text, integer, integer, integer, boolean[], text[], text) to anon, authenticated;
grant execute on function public.get_pod_detail(text) to anon, authenticated;
grant execute on function public.get_pod_challenge_results(uuid, text) to anon, authenticated;
