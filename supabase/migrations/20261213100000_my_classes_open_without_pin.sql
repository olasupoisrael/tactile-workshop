-- 1. "My classes" in Teacher Studio: list the classes the signed-in teacher's
--    account owns, newest first, so they can be opened from any phone.
--    Returns only code, school, class name, level and date. No PINs, no pupils.
-- 2. A class the teacher's account owns opens for that account with no class
--    PIN (the phone's teacher profile PIN guards the device, and a forgotten
--    class PIN can't lock a teacher out). Other accounts and guests are still
--    turned away. Classes with no owner yet still need their Teacher PIN, and
--    the right PIN while signed in makes the class yours.
--    This replaces 20261213090000_owner_needs_teacher_pin.sql.
-- Safe to run more than once. Paste into Supabase dashboard -> SQL Editor ->
-- New query -> Run. If any statement fails, nothing is changed.

begin;

create index if not exists classrooms_owner_id_idx on public.classrooms (owner_id);

create or replace function public.my_classrooms()
returns jsonb
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  v_uid uuid := auth.uid();
  v_rows jsonb;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'Sign in to see your classes.');
  end if;

  select coalesce(jsonb_agg(r order by r.created_at desc), '[]'::jsonb)
    into v_rows
    from (
      select c.class_code, c.school_name, c.class_name, c.class_band, c.created_at
        from public.classrooms c
       where c.owner_id = v_uid
       order by c.created_at desc
       limit 100
    ) r;

  return jsonb_build_object('ok', true, 'classes', v_rows);
end;
$$;

revoke all on function public.my_classrooms() from public;
grant execute on function public.my_classrooms() to anon, authenticated;

-- Owner opens their class with the account alone.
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

revoke all on function public.get_classroom_dashboard(text, text) from public;
grant execute on function public.get_classroom_dashboard(text, text) to anon, authenticated;

commit;
