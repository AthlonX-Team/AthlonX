-- Enlace opcional en una notificación: a dónde lleva al tocarla.
-- Hasta ahora solo se podía actuar sobre las que traen una solicitud (vinculación,
-- dorsal, invitación a torneo). Las demás, como el comentario del entrenador, se
-- leían pero no había forma de ir a verlas.

alter table public.user_notifications add column if not exists link text;

-- El comentario del entrenador lleva al panel de Entrenamiento, donde se ve el
-- último entrenamiento con sus comentarios.
create or replace function public.calendar_save_event_comment(
  p_event uuid, p_fecha date, p_body text, p_target uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_team uuid;
begin
  select team_id into v_team from public.team_calendar_events where id = p_event;
  if v_team is null then raise exception 'El entrenamiento no existe.'; end if;
  if not public.calendar_can_comment(p_event) then
    raise exception 'Solo el entrenador o el owner del equipo puede dejar comentarios.';
  end if;
  if coalesce(trim(p_body), '') = '' then raise exception 'Escribe el comentario.'; end if;
  if p_target is not null and not exists (
    select 1 from public.team_user_memberships m
    where m.team_id = v_team and m.user_id = p_target and m.status = 'active'
  ) then
    raise exception 'Esa persona no está activa en el equipo.';
  end if;

  insert into public.calendar_event_comments (event_id, occurrence_date, author_id, target_user_id, body)
  values (p_event, p_fecha, auth.uid(), p_target, trim(p_body))
  returning id into v_id;

  if p_target is not null then
    insert into public.user_notifications (recipient_user_id, title, body, link)
    values (p_target, 'Comentario de tu entrenador',
            'Tu entrenador dejó un comentario sobre el último entrenamiento.', '/entrenamientos');
  else
    insert into public.user_notifications (recipient_user_id, title, body, link)
    select m.user_id, 'Comentario del entrenador',
           'Hay un comentario nuevo sobre el último entrenamiento del equipo.', '/entrenamientos'
    from public.team_user_memberships m
    where m.team_id = v_team and m.status = 'active' and m.role = 'atleta'
      and m.user_id is not null and m.user_id <> auth.uid();
  end if;
  return v_id;
end;
$$;
revoke all on function public.calendar_save_event_comment(uuid, date, text, uuid) from public, anon;
grant execute on function public.calendar_save_event_comment(uuid, date, text, uuid) to authenticated;

-- El aviso de encuesta de esfuerzo abierta lleva a Carga y salud.
create or replace function public.load_survey_open_custom(p_survey uuid, p_opens timestamptz, p_key text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  s public.load_surveys;
  v_occ uuid;
  v_closes timestamptz;
begin
  select * into s from public.load_surveys where id = p_survey;
  if s.id is null or not s.active then return; end if;
  v_closes := p_opens + make_interval(hours => public.load_survey_open_hours(s.schedule));
  insert into public.load_survey_occurrences (survey_id, team_id, period_key, opens_at, closes_at)
  values (s.id, s.team_id, p_key, p_opens, v_closes)
  on conflict (survey_id, period_key) do nothing
  returning id into v_occ;
  if v_occ is not null then
    insert into public.user_notifications (recipient_user_id, title, body, link)
    select m.user_id, 'Encuesta de esfuerzo',
      '"' || s.title || '" está abierta. Respóndela antes del ' ||
      to_char(v_closes at time zone 'America/Panama', 'DD/MM') || ' a las ' ||
      to_char(v_closes at time zone 'America/Panama', 'HH24:MI') || '.',
      '/carga-salud'
    from public.team_user_memberships m
    where m.team_id = s.team_id and m.status = 'active' and m.role = 'atleta' and m.user_id is not null;
  end if;
end;
$$;
revoke all on function public.load_survey_open_custom(uuid, timestamptz, text) from public, anon, authenticated;
