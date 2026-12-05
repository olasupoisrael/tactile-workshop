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
