-- Weekly class league counts learning, not grinding.
--
-- Before: every homework sent added its right answers + 5, so re-doing the
-- same homework ten times (or racing through many) beat careful work.
-- Now, for each pupil this week:
--   * each homework counts once, with the pupil's BEST try on it, so going back
--     to fix mistakes raises your points and repeating it for points does not;
--   * "learned" = questions you got right on a later try that you missed on
--     your first try at that homework (shown in the league and worth +1 extra);
--   * +5 for each different homework finished, at most 5 homeworks a day count.
-- Same Monday reset (Africa/Lagos), same top 30 rows, same JSON shape plus a
-- `learned` number per row. Safe to run more than once.

begin;

create index if not exists drill_submissions_class_alias_time_idx
  on public.drill_submissions (class_code, (lower(left(student_alias, 24))), submitted_at);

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

  with week as (
    select lower(left(d.student_alias, 24)) as alias_key,
           left(d.student_alias, 24) as alias,
           d.world_id, d.seed, d.drill_title,
           d.score, d.total, d.submitted_at,
           (d.submitted_at at time zone 'Africa/Lagos')::date as day
      from public.drill_submissions d
     where d.class_code = p_class_code
       and d.submitted_at >= v_week_start
  ),
  -- One row per pupil per homework: first try, best try, when first sent.
  per_homework as (
    select alias_key,
           (array_agg(alias order by submitted_at desc))[1] as alias,
           (array_agg(score order by submitted_at))[1] as first_score,
           max(score) as best_score,
           min(day) as first_day
      from week
     group by alias_key, world_id, seed, drill_title
  ),
  -- At most 5 different homeworks a day count (no grinding).
  counted as (
    select *,
           row_number() over (partition by alias_key, first_day order by best_score desc) as n_in_day
      from per_homework
  ),
  pupils as (
    select (array_agg(alias))[1] as alias,
           sum(best_score)::int as right_answers,
           sum(greatest(best_score - first_score, 0))::int as learned,
           count(*)::int as drills
      from counted
     where n_in_day <= 5
     group by alias_key
  )
  select coalesce(jsonb_agg(r order by r.points desc, r.learned desc, r.alias), '[]'::jsonb)
    into v_rows
    from (
      select alias,
             right_answers + learned + 5 * drills as points,
             learned,
             drills
        from pupils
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

commit;
