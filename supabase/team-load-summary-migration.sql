-- Resumen de carga del equipo: promedio por persona y del equipo, usando solo encuestas FIJAS (escala 0–10).
-- Las encuestas no fijas no generan estadística. Las anónimas cuentan para el promedio del equipo, pero no aparecen por persona.
-- Solo entrenador o owner, con plan entrenador_pro. Idempotente.
create or replace function public.team_load_summary(p_team uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_team numeric;
  v_athletes jsonb;
begin
  if not public.is_team_coach(p_team) then raise exception 'Solo el entrenador del equipo puede ver la carga.'; end if;
  if not public.persona_has_flag('entrenador_pro') then raise exception 'La carga del equipo es parte de Entrenador Pro.'; end if;

  create temp table if not exists load_scale_tmp (anonymous boolean, athlete_id uuid, v numeric, submitted_at timestamptz) on commit drop;
  delete from load_scale_tmp;
  insert into load_scale_tmp
  select s.anonymous, r.athlete_id, (a.value #>> '{}')::numeric, r.submitted_at
  from public.load_surveys s
  join public.load_survey_occurrences o on o.survey_id = s.id
  join public.load_survey_responses r on r.occurrence_id = o.id
  join public.load_survey_answers a on a.response_id = r.id
  join public.load_survey_questions q on q.id = a.question_id and q.type = 'escala'
  where s.team_id = p_team and s.kind = 'fija' and s.active;

  select round(avg(v), 1) into v_team from load_scale_tmp;

  select coalesce(jsonb_agg(jsonb_build_object(
      'athlete_id', m.user_id,
      'name', coalesce(p.full_name, 'Jugador'),
      'average', x.avg_v,
      'responses', coalesce(x.n, 0),
      'last_value', x.last_v,
      'last_at', x.last_at
    ) order by coalesce(p.full_name, '')), '[]'::jsonb)
  into v_athletes
  from public.team_user_memberships m
  left join public.profiles p on p.id = m.user_id
  left join lateral (
    select round(avg(sc.v), 1) as avg_v, count(*)::int as n,
      (select sc2.v from load_scale_tmp sc2 where sc2.athlete_id = m.user_id and not sc2.anonymous order by sc2.submitted_at desc limit 1) as last_v,
      (select sc2.submitted_at from load_scale_tmp sc2 where sc2.athlete_id = m.user_id and not sc2.anonymous order by sc2.submitted_at desc limit 1) as last_at
    from load_scale_tmp sc where sc.athlete_id = m.user_id and not sc.anonymous
  ) x on true
  where m.team_id = p_team and m.role = 'atleta' and m.status = 'active' and m.user_id is not null;

  return jsonb_build_object('team_average', v_team, 'athletes', v_athletes);
end;
$$;
revoke all on function public.team_load_summary(uuid) from public, anon;
grant execute on function public.team_load_summary(uuid) to authenticated;
