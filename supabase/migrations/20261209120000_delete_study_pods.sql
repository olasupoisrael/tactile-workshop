-- Delete a Study Pod for good.
-- The phone that creates a Pod sends a random owner key; only its SHA-256 hash
-- is stored. delete_study_pod removes the Pod, its challenges and every score
-- (on delete cascade) when the same key is given. Pods made before this
-- migration have no key, so they can only be removed from a phone's list.

alter table public.study_pods
  add column if not exists owner_key_hash text;

drop function if exists public.create_study_pod(text, text, text, text);

create or replace function public.create_study_pod(
  p_pod_code       text,
  p_pod_name       text,
  p_class_band     text,
  p_creator_alias  text,
  p_owner_key      text default ''
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code  text := upper(btrim(coalesce(p_pod_code, '')));
  v_name  text := btrim(coalesce(p_pod_name, ''));
  v_alias text := left(coalesce(nullif(btrim(p_creator_alias), ''), 'Learner'), 24);
  v_key   text := btrim(coalesce(p_owner_key, ''));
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
  if v_key <> '' and char_length(v_key) not between 16 and 64 then
    return jsonb_build_object('ok', false, 'error', 'Invalid owner key.');
  end if;

  insert into public.study_pods (pod_code, pod_name, class_band, created_by_alias, owner_key_hash)
  values (
    v_code, v_name, p_class_band, v_alias,
    case when v_key = '' then null else encode(sha256(convert_to(v_key, 'UTF8')), 'hex') end
  )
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

create or replace function public.delete_study_pod(
  p_pod_code   text,
  p_owner_key  text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text := upper(btrim(coalesce(p_pod_code, '')));
  v_key  text := btrim(coalesce(p_owner_key, ''));
  v_hash text;
begin
  if not public.check_rate_limit('delete_study_pod', 20, 900) then
    return jsonb_build_object('ok', false, 'error', 'Too many tries. Please wait a few minutes.');
  end if;
  select p.owner_key_hash into v_hash from public.study_pods p where p.pod_code = v_code;
  if not found then
    -- Already gone: treat as done so the phone can clear it.
    return jsonb_build_object('ok', true);
  end if;
  if v_hash is null or v_key = '' or v_hash <> encode(sha256(convert_to(v_key, 'UTF8')), 'hex') then
    return jsonb_build_object('ok', false, 'error', 'Only the phone that made this Pod can delete it.');
  end if;

  delete from public.study_pods where pod_code = v_code;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.create_study_pod(text, text, text, text, text) from public;
revoke all on function public.delete_study_pod(text, text) from public;
grant execute on function public.create_study_pod(text, text, text, text, text) to anon, authenticated;
grant execute on function public.delete_study_pod(text, text) to anon, authenticated;

notify pgrst, 'reload schema';
