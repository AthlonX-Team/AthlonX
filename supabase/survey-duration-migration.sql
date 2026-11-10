-- Tiempo para responder una encuesta de carga (fija y no fija).
-- Antes el periodo cerraba siempre a los 7 días. Ahora cada encuesta guarda
-- schedule.open_hours (horas que queda abierta) y el periodo cierra según eso.
-- Las encuestas que no lo tengan siguen cerrando a los 7 días (168 horas).

-- Horas que queda abierta una encuesta, acotadas entre 1 hora y 30 días.
-- El valor viene del cliente: si no es un entero razonable se usan las 168 horas,
-- para que un dato raro no tumbe el trabajo que abre los periodos.
create or replace function public.load_survey_open_hours(p_schedule jsonb)
returns integer
language sql
immutable
as $$
  select greatest(1, least(720, coalesce(
    case when p_schedule ->> 'open_hours' ~ '^[0-9]{1,6}$' then (p_schedule ->> 'open_hours')::int end,
    168)));
$$;

-- Abre un periodo (occurrence) y avisa a los atletas activos. Idempotente por clave.
-- El cierre sale del tiempo para responder de la encuesta.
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
    insert into public.user_notifications (recipient_user_id, title, body)
    select m.user_id, 'Encuesta de esfuerzo',
      '"' || s.title || '" está abierta. Respóndela antes del ' ||
      to_char(v_closes at time zone 'America/Panama', 'DD/MM') || ' a las ' ||
      to_char(v_closes at time zone 'America/Panama', 'HH24:MI') || '.'
    from public.team_user_memberships m
    where m.team_id = s.team_id and m.status = 'active' and m.role = 'atleta' and m.user_id is not null;
  end if;
end;
$$;
revoke all on function public.load_survey_open_custom(uuid, timestamptz, text) from public, anon, authenticated;
