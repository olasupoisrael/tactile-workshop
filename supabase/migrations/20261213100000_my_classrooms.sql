-- "My classes" in Teacher Studio: list the classes the signed-in teacher's
-- account owns, newest first, so they can be opened from any phone.
-- Returns only code, school, class name, level and date. No PINs, no pupils.
-- Opening a class still needs its Teacher PIN.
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

commit;
