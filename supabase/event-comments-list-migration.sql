-- Comentarios de una actividad concreta, para verlos desde el calendario.
-- Esta función es security definer, así que NO se le aplica la política de la tabla:
-- la condición de visibilidad se repite aquí a propósito. Sin ella, un atleta vería
-- los comentarios privados dirigidos a sus compañeros.

create or replace function public.calendar_event_comments_list(p_event uuid, p_fecha date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_team uuid;
  v_puede_comentar boolean;
begin
  select team_id into v_team from public.team_calendar_events where id = p_event;
  if v_team is null then raise exception 'El evento no existe.'; end if;
  if not exists (
    select 1 from public.team_user_memberships m
    where m.team_id = v_team and m.user_id = auth.uid() and m.status = 'active'
  ) then
    raise exception 'No perteneces a este equipo.';
  end if;
  v_puede_comentar := public.calendar_can_comment(p_event);

  return jsonb_build_object(
    'puedo_comentar', v_puede_comentar,
    'comentarios', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id,
        'cuerpo', c.body,
        'creado', c.created_at,
        'para_mi', c.target_user_id = auth.uid(),
        'para_equipo', c.target_user_id is null,
        'destinatario', coalesce(pd.full_name, ''),
        'autor', coalesce(pa.full_name, 'Entrenador')) order by c.created_at desc)
      from public.calendar_event_comments c
      left join public.profiles pa on pa.id = c.author_id
      left join public.profiles pd on pd.id = c.target_user_id
      where c.event_id = p_event
        and c.occurrence_date = p_fecha
        and (c.target_user_id is null
             or c.target_user_id = auth.uid()
             or v_puede_comentar)), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.calendar_event_comments_list(uuid, date) from public, anon;
grant execute on function public.calendar_event_comments_list(uuid, date) to authenticated;
