-- Respuestas de una encuesta de carga, al estilo de Google Forms:
-- resumen por pregunta (medias y reparto) y vista individual por persona.
-- La pantalla arma los conteos; aquí se entregan las respuestas crudas.
-- Si la encuesta es anónima no viaja ninguna identidad al navegador: ni el id ni el nombre.
-- p_occurrence nulo trae todos los periodos; con un id, solo ese.

create or replace function public.load_survey_results(p_survey uuid, p_occurrence uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  s public.load_surveys;
  v_result jsonb;
begin
  select * into s from public.load_surveys where id = p_survey;
  if s.id is null then raise exception 'La encuesta no existe.'; end if;
  if not public.is_team_coach(s.team_id) then raise exception 'Sin acceso a esta encuesta.'; end if;

  select jsonb_build_object(
    'survey', jsonb_build_object('id', s.id, 'title', s.title, 'kind', s.kind,
      'frequency', s.frequency, 'anonymous', s.anonymous),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', q.id, 'position', q.position, 'type', q.type, 'label', q.label,
        'options', coalesce(q.options, '[]'::jsonb), 'min', q.min_value, 'max', q.max_value
      ) order by q.position)
      from public.load_survey_questions q where q.survey_id = s.id), '[]'::jsonb),
    'occurrences', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', o.id, 'period_key', o.period_key, 'opens_at', o.opens_at, 'closes_at', o.closes_at,
        'responded', (select count(*) from public.load_survey_responses r where r.occurrence_id = o.id)
      ) order by o.opens_at desc)
      from public.load_survey_occurrences o where o.survey_id = s.id), '[]'::jsonb),
    -- Cuántos atletas activos podrían responder, para el «respondieron X de Y».
    'athletes', (select count(*) from public.team_user_memberships m
      where m.team_id = s.team_id and m.status = 'active' and m.role = 'atleta' and m.user_id is not null),
    'responses', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id,
        'occurrence_id', r.occurrence_id,
        'submitted_at', r.submitted_at,
        'athlete_id', case when s.anonymous then null else r.athlete_id end,
        'name', case when s.anonymous then null else coalesce(p.full_name, 'Atleta') end,
        'answers', coalesce((
          select jsonb_object_agg(a.question_id::text, a.value)
          from public.load_survey_answers a where a.response_id = r.id), '{}'::jsonb)
      ) order by r.submitted_at)
      from public.load_survey_responses r
      join public.load_survey_occurrences o on o.id = r.occurrence_id
      left join public.profiles p on p.id = r.athlete_id
      where o.survey_id = s.id and (p_occurrence is null or r.occurrence_id = p_occurrence)), '[]'::jsonb)
  ) into v_result;
  return v_result;
end;
$$;
revoke all on function public.load_survey_results(uuid, uuid) from public, anon;
grant execute on function public.load_survey_results(uuid, uuid) to authenticated;
