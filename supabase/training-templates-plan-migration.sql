-- Una plantilla de sesión también puede ser un documento, no solo una lista de ejercicios.
-- Así el entrenador guarda su PDF de siempre y lo reutiliza sin volver a subirlo.

alter table public.team_training_templates
  add column if not exists plan_path text,
  add column if not exists plan_mime text,
  add column if not exists plan_nombre text;

-- Guardar una plantilla. Con ejercicios o con documento, nunca las dos cosas:
-- una plantilla que trajera las dos dejaría la sesión con dos planes distintos.
create or replace function public.save_training_template(
  p_team uuid,
  p_nombre text,
  p_ejercicios jsonb default null,
  p_plan_path text default null,
  p_plan_mime text default null,
  p_plan_nombre text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_ejercicios jsonb := coalesce(p_ejercicios, '[]'::jsonb);
begin
  if public.calendar_team_role(p_team) not in ('owner', 'entrenador') then
    raise exception 'Solo el entrenador o el owner del equipo puede guardar plantillas.';
  end if;
  if coalesce(trim(p_nombre), '') = '' then raise exception 'Ponle un nombre a la plantilla.'; end if;
  if p_plan_path is null and jsonb_array_length(v_ejercicios) = 0 then
    raise exception 'La plantilla necesita ejercicios o un documento.';
  end if;
  if p_plan_path is not null then v_ejercicios := '[]'::jsonb; end if;

  insert into public.team_training_templates (team_id, name, exercises, created_by, plan_path, plan_mime, plan_nombre)
  values (p_team, trim(p_nombre), v_ejercicios, auth.uid(), p_plan_path, p_plan_mime, p_plan_nombre)
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.save_training_template(uuid, text, jsonb, text, text, text) from public, anon;
grant execute on function public.save_training_template(uuid, text, jsonb, text, text, text) to authenticated;

create or replace function public.delete_training_template(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_team uuid;
begin
  select team_id into v_team from public.team_training_templates where id = p_id;
  if v_team is null then return; end if;
  if public.calendar_team_role(v_team) not in ('owner', 'entrenador') then
    raise exception 'No puedes borrar esta plantilla.';
  end if;
  delete from public.team_training_templates where id = p_id;
end;
$$;
revoke all on function public.delete_training_template(uuid) from public, anon;
grant execute on function public.delete_training_template(uuid) to authenticated;

-- El documento de una plantilla se abre con la misma ruta que el de una sesión,
-- así que can_see_training_plan tiene que reconocerlo también.
create or replace function public.can_see_training_plan(p_path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.team_training_sessions s
    join public.team_user_memberships m on m.team_id = s.team_id
    where s.plan_path = p_path and m.user_id = auth.uid() and m.status = 'active'
  ) or exists (
    select 1 from public.team_training_templates t
    join public.team_user_memberships m on m.team_id = t.team_id
    where t.plan_path = p_path and m.user_id = auth.uid() and m.status = 'active'
  );
$$;
revoke all on function public.can_see_training_plan(text) from public, anon;
grant execute on function public.can_see_training_plan(text) to authenticated;
