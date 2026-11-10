-- Editar encuestas de carga ya creadas.
-- Siempre se puede cambiar: título, descripción, anónima, frecuencia y programación.
-- Las preguntas solo se pueden cambiar mientras no haya respuestas: borrarlas arrastraría
-- las respuestas por la cascada de load_survey_answers.question_id.
-- El tipo (fija / no fija) se elige al crear y no cambia.

-- Datos de una encuesta para abrir el editor. Solo el cuerpo técnico que la puede gestionar.
create or replace function public.load_survey_for_edit(p_survey uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  s public.load_surveys;
  v_responses integer;
  v_occurrences integer;
begin
  select * into s from public.load_surveys where id = p_survey;
  if s.id is null then raise exception 'La encuesta no existe.'; end if;
  if not public.is_team_coach(s.team_id) then raise exception 'Solo el entrenador o el owner del equipo puede editar encuestas.'; end if;

  select count(*) into v_occurrences from public.load_survey_occurrences o where o.survey_id = s.id;
  select count(*) into v_responses
  from public.load_survey_responses r
  join public.load_survey_occurrences o on o.id = r.occurrence_id
  where o.survey_id = s.id;

  return jsonb_build_object(
    'id', s.id, 'title', s.title, 'description', s.description, 'kind', s.kind,
    'frequency', s.frequency, 'anonymous', s.anonymous, 'schedule', coalesce(s.schedule, '{}'::jsonb),
    'has_responses', v_responses > 0, 'has_occurrences', v_occurrences > 0,
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', q.id, 'type', q.type, 'label', q.label, 'help', q.help,
        'required', q.required, 'options', q.options, 'min', q.min_value, 'max', q.max_value
      ) order by q.position)
      from public.load_survey_questions q where q.survey_id = s.id), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.load_survey_for_edit(uuid) from public, anon;
grant execute on function public.load_survey_for_edit(uuid) to authenticated;

-- Guardar los cambios de una encuesta. p_questions nulo deja las preguntas como están.
create or replace function public.update_load_survey(
  p_survey uuid, p_title text, p_description text, p_frequency text,
  p_anonymous boolean, p_questions jsonb default null, p_schedule jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  s public.load_surveys;
  q jsonb;
  i integer := 0;
  v_responses integer;
  v_occurrences integer;
  v_frequency text;
  v_schedule jsonb;
  v_opens timestamptz;
begin
  select * into s from public.load_surveys where id = p_survey;
  if s.id is null then raise exception 'La encuesta no existe.'; end if;
  if not public.is_team_coach(s.team_id) then raise exception 'Solo el entrenador o el owner del equipo puede editar encuestas.'; end if;
  if not public.persona_has_flag('entrenador_pro') then raise exception 'Editar encuestas es parte del plan Entrenador Pro.'; end if;
  if coalesce(trim(p_title), '') = '' then raise exception 'La encuesta necesita un título.'; end if;

  select count(*) into v_occurrences from public.load_survey_occurrences o where o.survey_id = s.id;
  select count(*) into v_responses
  from public.load_survey_responses r
  join public.load_survey_occurrences o on o.id = r.occurrence_id
  where o.survey_id = s.id;

  if s.kind = 'fija' then
    if p_frequency not in ('semanal', 'mensual', 'por_sesion', 'dias_especificos', 'actividad_y_dias') then
      raise exception 'Elige cuándo se publica la encuesta fija.';
    end if;
    v_frequency := p_frequency;
    v_schedule := coalesce(p_schedule, '{}'::jsonb);
    if coalesce(v_schedule -> 'send' ->> 'time', '') = '' then
      v_schedule := jsonb_set(v_schedule, '{send}', '{"time": "08:00"}'::jsonb);
    end if;
  else
    v_frequency := null;
    -- Una no fija que ya se abrió mantiene su programación: el aviso ya salió.
    v_schedule := case when v_occurrences > 0 then coalesce(s.schedule, '{}'::jsonb) else coalesce(p_schedule, '{}'::jsonb) end;
  end if;

  if p_questions is not null then
    if v_responses > 0 then
      raise exception 'Esta encuesta ya tiene respuestas: no se pueden cambiar las preguntas.';
    end if;
    if jsonb_array_length(p_questions) = 0 then raise exception 'La encuesta necesita al menos una pregunta.'; end if;
    delete from public.load_survey_questions where survey_id = s.id;
    for q in select value from jsonb_array_elements(p_questions) loop
      i := i + 1;
      insert into public.load_survey_questions (survey_id, position, type, label, help, required, options, min_value, max_value)
      values (s.id, i, q ->> 'type', trim(q ->> 'label'), nullif(trim(coalesce(q ->> 'help', '')), ''),
        coalesce((q ->> 'required')::boolean, false), coalesce(q -> 'options', '[]'::jsonb),
        (q ->> 'min')::numeric, (q ->> 'max')::numeric);
    end loop;
  end if;

  update public.load_surveys
  set title = trim(p_title),
      description = nullif(trim(coalesce(p_description, '')), ''),
      frequency = v_frequency,
      anonymous = coalesce(p_anonymous, false),
      schedule = v_schedule
  where id = s.id;

  -- No fija todavía sin abrir: si su hora quedó en el pasado, se publica ya.
  if s.kind = 'no_fija' and v_occurrences = 0 then
    v_opens := coalesce((v_schedule ->> 'at')::timestamptz, now());
    if v_opens <= now() then
      perform public.load_survey_open_custom(s.id, v_opens, 'U' || to_char(v_opens, 'YYYYMMDDHH24MI'));
    end if;
  end if;
end;
$$;
revoke all on function public.update_load_survey(uuid, text, text, text, boolean, jsonb, jsonb) from public, anon;
grant execute on function public.update_load_survey(uuid, text, text, text, boolean, jsonb, jsonb) to authenticated;
