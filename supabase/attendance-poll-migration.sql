-- Asistencia a un entrenamiento vista como encuesta, al estilo de WhatsApp:
-- cada opción con su conteo, su porcentaje y quiénes la eligieron.
--
-- A diferencia de calendar_team_attendance, que solo ven el entrenador y el directivo,
-- esto lo ve **cualquier miembro activo del equipo**: igual que en una encuesta de
-- WhatsApp, donde todos ven quién votó qué. Fuera del equipo no se ve nada.

create or replace function public.calendar_event_poll(p_event uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_team uuid;
  v_total integer;
  v_plantilla integer;
begin
  select e.team_id into v_team from public.team_calendar_events e where e.id = p_event;
  if v_team is null then raise exception 'El evento no existe.'; end if;
  if not exists (
    select 1 from public.team_user_memberships m
    where m.team_id = v_team and m.user_id = auth.uid() and m.status = 'active'
  ) then
    raise exception 'No perteneces a este equipo.';
  end if;

  select count(*) into v_total
  from public.calendar_attendance a
  where a.source = 'team' and a.event_id = p_event;

  -- Cuántos podrían responder, para saber cuántos faltan.
  select count(distinct m.user_id) into v_plantilla
  from public.team_user_memberships m
  where m.team_id = v_team and m.status = 'active' and m.user_id is not null and m.role = 'atleta';

  return jsonb_build_object(
    'total', v_total,
    'plantilla', v_plantilla,
    'sin_responder', greatest(v_plantilla - v_total, 0),
    'opciones', (
      select jsonb_agg(jsonb_build_object(
        'valor', o.valor,
        'etiqueta', o.etiqueta,
        'cantidad', coalesce(c.cantidad, 0),
        'porcentaje', case when v_total = 0 then 0 else round(coalesce(c.cantidad, 0) * 100.0 / v_total) end,
        'personas', coalesce(c.personas, '[]'::jsonb)
      ) order by o.orden)
      from (values ('voy', 'Voy', 1), ('tal_vez', 'Tal vez', 2), ('no_voy', 'No voy', 3)) as o(valor, etiqueta, orden)
      left join (
        select a.response,
               count(*) as cantidad,
               jsonb_agg(jsonb_build_object(
                 'user_id', a.user_id,
                 'nombre', coalesce(p.full_name, 'Jugador'),
                 'foto', p.avatar_url,
                 'respondio', a.updated_at) order by p.full_name) as personas
        from public.calendar_attendance a
        left join public.profiles p on p.id = a.user_id
        where a.source = 'team' and a.event_id = p_event
        group by a.response
      ) c on c.response = o.valor
    )
  );
end;
$$;
revoke all on function public.calendar_event_poll(uuid) from public, anon;
grant execute on function public.calendar_event_poll(uuid) to authenticated;
