-- AthlonX: modalidades de fútbol por reglas (5 vs 5 y 8 vs 8) y llave de cualquier tamaño (pedido por Edwin el 2026-12-09).
-- 1. Fútbol 5 vs 5 y 8 vs 8 usan la misma llave de eliminación directa, de 2 a 64 equipos (final, semifinales, cuartos,
--    octavos, dieciseisavos, treintaidosavos). Sale la regla vieja "5 vs 5 = exactamente 10 equipos".
-- 2. El empate se define por torneo: tiempo extra (dos tiempos con descanso) y luego penales, o penales directos.
--    Columnas nuevas en tournament_competition_settings; por defecto, tiempo extra de 2 × 5 sin descanso (10 minutos,
--    como el fútbol 8 de antes).
-- 3. Los administradores de la organización dueña del torneo también generan y eliminan la llave (antes solo created_by).
-- Las tablas y el resto de las reglas (tiempos, descanso, plantilla) ya venían del formulario. Idempotente.

alter table public.tournament_competition_settings
  add column if not exists tiebreak_mode text not null default 'extra_time',
  add column if not exists extra_half_minutes integer not null default 5,
  add column if not exists extra_halftime_minutes integer not null default 0;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'tournament_competition_settings_tiebreak_mode_check') then
    alter table public.tournament_competition_settings add constraint tournament_competition_settings_tiebreak_mode_check
      check (tiebreak_mode in ('extra_time', 'penalties'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'tournament_competition_settings_extra_time_check') then
    alter table public.tournament_competition_settings add constraint tournament_competition_settings_extra_time_check
      check (extra_half_minutes between 1 and 60 and extra_halftime_minutes between 0 and 30);
  end if;
end;
$$;

-- Modalidades de fútbol que se juegan con la llave de eliminación directa.
create or replace function public.football_bracket_modality(p_code text)
returns boolean
language sql
immutable
as $$
  select coalesce(p_code in ('futbol-5', 'futbol-8'), false);
$$;

-- Nombre de la ronda según cuántos equipos quedan.
create or replace function public.football_round_name(p_size integer)
returns text
language sql
immutable
as $$
  select case p_size
    when 2 then 'Final' when 4 then 'Semifinales' when 8 then 'Cuartos de final' when 16 then 'Octavos de final'
    when 32 then 'Dieciseisavos de final' when 64 then 'Treintaidosavos de final' else 'Ronda de ' || p_size end;
$$;

create or replace function public.validate_football_competition_settings()
returns trigger
language plpgsql
set search_path to 'public'
as $function$
declare modality_code text; rule_id uuid; discipline_code text; on_field integer;
begin
  select d.code into discipline_code
  from public.tournaments t join public.disciplines d on d.id = t.discipline_id
  where t.id = new.tournament_id;
  if new.courts_count not between 1 and 3 or (discipline_code = 'futbol' and new.courts_count > 2) then
    raise exception 'El número de canchas no es válido para esta disciplina.';
  end if;
  select m.code, r.id, r.players_on_field into modality_code, rule_id, on_field
  from public.tournaments t join public.sport_modalities m on m.id = t.modality_id
  join public.disciplines d on d.id = t.discipline_id and d.id = m.discipline_id
  left join public.sport_modality_rules r on r.modality_id = m.id
  where t.id = new.tournament_id and d.code = 'futbol';
  if public.football_bracket_modality(modality_code) then
    if new.competition_format <> 'knockout' or new.max_teams not in (2, 4, 8, 16, 32, 64) then
      raise exception 'El fútbol por eliminación directa admite 2, 4, 8, 16, 32 o 64 equipos.';
    end if;
    if rule_id is null then raise exception 'Faltan las reglas de la modalidad.'; end if;
    if new.max_roster_size is not null and on_field is not null and new.max_roster_size < on_field then
      raise exception 'La plantilla máxima no puede ser menor que los % jugadores en cancha.', on_field;
    end if;
    new.modality_rules_id := rule_id;
  end if;
  return new;
end $function$;

create or replace function public.limit_football_eight_teams()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare target_tournament uuid; limit_teams integer;
begin
  target_tournament := case when tg_op = 'DELETE' then old.tournament_id else new.tournament_id end;
  perform 1 from public.tournaments t join public.sport_modalities m on m.id = t.modality_id
  where t.id = target_tournament and public.football_bracket_modality(m.code) for update of t;
  if not found then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  if tg_op = 'UPDATE' and new.tournament_id = old.tournament_id and new.division_id = old.division_id and new.team_id = old.team_id then return new; end if;
  if exists (select 1 from public.tournament_knockout_stages where tournament_id = target_tournament) then
    raise exception 'La inscripción está cerrada porque la llave ya fue generada.';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  select s.max_teams into limit_teams from public.tournament_competition_settings s where s.tournament_id = new.tournament_id;
  if limit_teams is not null and (select count(*) from public.tournament_teams where tournament_id = new.tournament_id) >= limit_teams then
    raise exception 'Este torneo admite un máximo de % equipos.', limit_teams;
  end if;
  return new;
end $function$;

create or replace function public.generate_football_eight_bracket(p_tournament_id uuid, p_division_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  team_ids uuid[]; stage_ids uuid[] := '{}'; fixture_ids uuid[] := '{}';
  new_id uuid; match_id uuid; date_base integer; round_no integer; pos integer;
  courts integer; match_interval integer; match_slot integer; total integer; rounds integer; size integer;
begin
  perform 1 from public.tournaments t join public.sport_modalities m on m.id = t.modality_id
  join public.disciplines d on d.id = t.discipline_id
  join public.tournament_competition_settings s on s.tournament_id = t.id
  where t.id = p_tournament_id and (t.created_by = auth.uid() or (t.organization_id is not null and public.is_organization_manager(t.organization_id)))
    and d.code = 'futbol' and public.football_bracket_modality(m.code)
    and s.competition_format = 'knockout' and s.max_teams in (2, 4, 8, 16, 32, 64) for update of t;
  if not found then raise exception 'No autorizado o configuración de la llave incompleta.'; end if;
  select s.courts_count, s.max_teams,
    (s.half_duration_minutes * 2) + s.halftime_duration_minutes + s.interval_between_matches_minutes
    into courts, total, match_interval
  from public.tournament_competition_settings s
  where s.tournament_id = p_tournament_id;
  rounds := round(ln(total) / ln(2))::integer;
  if not exists (select 1 from public.tournament_divisions where id = p_division_id and tournament_id = p_tournament_id) then
    raise exception 'La división no pertenece al torneo.';
  end if;
  if exists (select 1 from public.tournament_knockout_stages where tournament_id = p_tournament_id) then
    raise exception 'La llave ya fue generada.';
  end if;
  select array_agg(team_id order by random()) into team_ids from public.tournament_teams
    where tournament_id = p_tournament_id and division_id = p_division_id;
  if coalesce(array_length(team_ids, 1), 0) <> total or
    (select count(*) from public.tournament_teams where tournament_id = p_tournament_id) <> total or
    (select count(distinct team_id) from public.tournament_teams where tournament_id = p_tournament_id and division_id = p_division_id) <> total then
    raise exception 'Se requieren exactamente % equipos distintos en una división.', total;
  end if;
  select coalesce(max(date_number), 0) into date_base from public.fixtures where tournament_id = p_tournament_id;
  for round_no in 1..rounds loop
    size := total / (2 ^ (round_no - 1))::integer;
    insert into public.tournament_knockout_stages(tournament_id, division_id, name, round_number, bracket_size)
      values(p_tournament_id, p_division_id, public.football_round_name(size), round_no, size)
      returning id into new_id;
    stage_ids := array_append(stage_ids, new_id);
    insert into public.fixtures(tournament_id, date_number) values(p_tournament_id, date_base + round_no) returning id into new_id;
    fixture_ids := array_append(fixture_ids, new_id);
    for pos in 1..(size / 2) loop
      match_id := null;
      if round_no = 1 then
        match_slot := floor((pos - 1) / courts);
        insert into public.matches(fixture_id, division_id, local_team_id, visitor_team_id)
        values(fixture_ids[1], p_division_id, team_ids[pos * 2 - 1], team_ids[pos * 2])
        returning id into match_id;
        update public.matches
        set court_number = ((pos - 1) % courts) + 1,
            scheduled_time = time '08:00' + make_interval(mins => match_slot * match_interval)
        where id = match_id;
      end if;
      insert into public.tournament_knockout_matches(stage_id, position, local_team_id, visitor_team_id, local_source, visitor_source, source_match_id, status)
      values(stage_ids[round_no], pos, case when round_no = 1 then team_ids[pos * 2 - 1] end,
        case when round_no = 1 then team_ids[pos * 2] end,
        case when round_no > 1 then 'Ganador del cruce ' || (pos * 2 - 1) end,
        case when round_no > 1 then 'Ganador del cruce ' || (pos * 2) end,
        match_id, case when round_no = 1 then 'scheduled' else 'pending' end);
    end loop;
  end loop;
end $function$;

CREATE OR REPLACE FUNCTION public.generate_football_eight_manual_bracket(p_tournament_id uuid, p_division_id uuid, p_pairings jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  team_ids uuid[];
  used_team_ids uuid[] := '{}';
  stage_ids uuid[] := '{}';
  fixture_ids uuid[] := '{}';
  new_id uuid;
  match_id uuid;
  date_base integer;
  round_no integer;
  pos integer;
  courts integer;
  pair jsonb;
  local_team uuid;
  visitor_team uuid;
  scheduled_match_time time;
  selected_court integer;
  total integer;
  rounds integer;
  size integer;
begin
  perform 1
  from public.tournaments t
  join public.sport_modalities m on m.id = t.modality_id
  join public.disciplines d on d.id = t.discipline_id
  join public.tournament_competition_settings s on s.tournament_id = t.id
  where t.id = p_tournament_id
    and (t.created_by = auth.uid() or (t.organization_id is not null and public.is_organization_manager(t.organization_id)))
    and d.code = 'futbol'
    and public.football_bracket_modality(m.code)
    and s.competition_format = 'knockout'
    and s.max_teams in (2, 4, 8, 16, 32, 64)
  for update of t;

  if not found then
    raise exception 'No autorizado o configuración de la llave incompleta.';
  end if;

  select s.courts_count, s.max_teams
  into courts, total
  from public.tournament_competition_settings s
  where s.tournament_id = p_tournament_id;
  rounds := round(ln(total) / ln(2))::integer;

  if jsonb_typeof(p_pairings) <> 'array'
     or jsonb_array_length(p_pairings) <> total / 2 then
    raise exception 'La llave manual debe tener exactamente % cruces.', total / 2;
  end if;

  if courts is null or courts < 1 then
    raise exception 'El torneo no tiene canchas configuradas.';
  end if;

  if exists (
    select 1
    from public.tournament_knockout_stages
    where tournament_id = p_tournament_id
  ) then
    raise exception 'La llave ya fue generada.';
  end if;

  select array_agg(tt.team_id order by tt.id)
  into team_ids
  from public.tournament_teams tt
  where tt.tournament_id = p_tournament_id
    and tt.division_id = p_division_id;

  if coalesce(array_length(team_ids, 1), 0) <> total
     or (select count(distinct tt.team_id)
         from public.tournament_teams tt
         where tt.tournament_id = p_tournament_id
           and tt.division_id = p_division_id) <> total then
    raise exception 'Se requieren exactamente % equipos en una división.', total;
  end if;

  for pos in 0..(total / 2 - 1) loop
    pair := p_pairings -> pos;
    local_team := (pair ->> 'local_team_id')::uuid;
    visitor_team := (pair ->> 'visitor_team_id')::uuid;
    scheduled_match_time := nullif(pair ->> 'scheduled_time', '')::time;
    selected_court := nullif(pair ->> 'court_number', '')::integer;

    if local_team is null or visitor_team is null
       or local_team = visitor_team then
      raise exception 'Cada cruce debe tener dos equipos distintos.';
    end if;
    if not (local_team = any(team_ids))
       or not (visitor_team = any(team_ids)) then
      raise exception 'Todos los equipos deben pertenecer a la división.';
    end if;
    if scheduled_match_time is null then
      raise exception 'Cada cruce debe tener una hora válida.';
    end if;
    if selected_court is null or selected_court < 1
       or selected_court > courts then
      raise exception 'La cancha seleccionada no está disponible.';
    end if;
    if local_team = any(used_team_ids)
       or visitor_team = any(used_team_ids) then
      raise exception 'Un equipo no puede aparecer en dos cruces.';
    end if;
    used_team_ids := array_append(used_team_ids, local_team);
    used_team_ids := array_append(used_team_ids, visitor_team);
  end loop;

  if coalesce(array_length(used_team_ids, 1), 0) <> total then
    raise exception 'Todos los equipos deben estar incluidos una sola vez.';
  end if;

  select coalesce(max(date_number), 0)
  into date_base
  from public.fixtures
  where tournament_id = p_tournament_id;

  for round_no in 1..rounds loop
    size := total / (2 ^ (round_no - 1))::integer;
    insert into public.tournament_knockout_stages(
      tournament_id, division_id, name, round_number, bracket_size
    ) values (
      p_tournament_id,
      p_division_id,
      public.football_round_name(size),
      round_no,
      size
    ) returning id into new_id;
    stage_ids := array_append(stage_ids, new_id);

    insert into public.fixtures(
      tournament_id, date_number, recesses, generated_at
    ) values (
      p_tournament_id,
      date_base + round_no,
      '[]'::jsonb,
      now()
    ) returning id into new_id;
    fixture_ids := array_append(fixture_ids, new_id);

    for pos in 1..(size / 2) loop
      match_id := null;
      if round_no = 1 then
        pair := p_pairings -> (pos - 1);
        insert into public.matches(
          fixture_id,
          division_id,
          local_team_id,
          visitor_team_id,
          court_number,
          scheduled_time
        ) values (
          fixture_ids[1],
          p_division_id,
          (pair ->> 'local_team_id')::uuid,
          (pair ->> 'visitor_team_id')::uuid,
          (pair ->> 'court_number')::integer,
          (pair ->> 'scheduled_time')::time
        ) returning id into match_id;
      end if;

      insert into public.tournament_knockout_matches(
        stage_id,
        position,
        local_team_id,
        visitor_team_id,
        local_source,
        visitor_source,
        source_match_id,
        status
      ) values (
        stage_ids[round_no],
        pos,
        case when round_no = 1 then (p_pairings -> (pos - 1) ->> 'local_team_id')::uuid end,
        case when round_no = 1 then (p_pairings -> (pos - 1) ->> 'visitor_team_id')::uuid end,
        case when round_no > 1 then 'Ganador del cruce ' || (pos * 2 - 1) end,
        case when round_no > 1 then 'Ganador del cruce ' || (pos * 2) end,
        match_id,
        case when round_no = 1 then 'scheduled' else 'pending' end
      );
    end loop;
  end loop;
end;
$function$;

CREATE OR REPLACE FUNCTION public.advance_football_eight_winner()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  bracket public.tournament_knockout_matches%rowtype;
  stage public.tournament_knockout_stages%rowtype;
  next_bracket public.tournament_knockout_matches%rowtype;
  winner uuid; next_fixture uuid; next_match uuid; source_date integer;
  courts integer; match_interval integer; next_position integer;
  match_slot integer;
  -- Partidos de las rondas anteriores, para seguir el orden de canchas y horarios (con 16 equipos: 0, 8, 12, 14).
  prior_matches integer;
begin
  if new.status <> 'finished' or old.status = 'finished' then return new; end if;
  if not exists (select 1 from public.fixtures f join public.tournaments t on t.id = f.tournament_id
    join public.sport_modalities m on m.id = t.modality_id where f.id = new.fixture_id and public.football_bracket_modality(m.code)) then return new; end if;
  -- Bloqueo por torneo: dos partidos de la misma ronda pueden finalizar simultáneamente.
  perform 1 from public.tournaments t join public.fixtures f on f.tournament_id = t.id where f.id = new.fixture_id for update of t;
  select * into bracket from public.tournament_knockout_matches where source_match_id = new.id for update;
  if not found then return new; end if;
  select * into stage from public.tournament_knockout_stages where id = bracket.stage_id;
  select s.courts_count,
    (s.half_duration_minutes * 2)
      + s.halftime_duration_minutes
      + s.interval_between_matches_minutes
    into courts, match_interval
  from public.tournament_competition_settings s
  where s.tournament_id = stage.tournament_id;
  winner := case when new.local_score > new.visitor_score then new.local_team_id
    when new.visitor_score > new.local_score then new.visitor_team_id
    when new.shootout_local_score > new.shootout_visitor_score then new.local_team_id else new.visitor_team_id end;
  update public.tournament_knockout_matches set winner_team_id = winner, status = 'finished' where id = bracket.id;
  select b.* into next_bracket from public.tournament_knockout_matches b
    join public.tournament_knockout_stages s on s.id = b.stage_id
    where s.tournament_id = stage.tournament_id and s.division_id = stage.division_id
      and s.round_number = stage.round_number + 1 and b.position = (bracket.position + 1) / 2 for update of b;
  if not found then
    update public.tournament_knockout_stages set status = 'finished' where id = stage.id;
    return new;
  end if;
  if bracket.position % 2 = 1 then next_bracket.local_team_id := winner; else next_bracket.visitor_team_id := winner; end if;
  if next_bracket.local_team_id is not null and next_bracket.visitor_team_id is not null and next_bracket.source_match_id is null then
    select date_number into source_date from public.fixtures where id = new.fixture_id;
    select id into next_fixture from public.fixtures where tournament_id = stage.tournament_id and date_number = source_date + 1;
    if next_fixture is null then raise exception 'No existe la jornada de la siguiente ronda.'; end if;
    next_position := (bracket.position + 1) / 2;
    prior_matches := stage.bracket_size * (2 ^ (stage.round_number - 1))::integer - stage.bracket_size / 2;
    match_slot := floor((prior_matches + next_position - 1) / courts);
    insert into public.matches(
      fixture_id, division_id, local_team_id, visitor_team_id,
      court_number, scheduled_time
    ) values (
      next_fixture, stage.division_id, next_bracket.local_team_id,
      next_bracket.visitor_team_id, ((prior_matches + next_position - 1) % courts) + 1,
      time '08:00' + make_interval(mins => match_slot * match_interval)
    ) returning id into next_match;
    next_bracket.source_match_id := next_match;
  end if;
  update public.tournament_knockout_matches set local_team_id = next_bracket.local_team_id,
    visitor_team_id = next_bracket.visitor_team_id, source_match_id = next_bracket.source_match_id,
    status = case when next_bracket.source_match_id is null then 'pending' else 'scheduled' end where id = next_bracket.id;
  return new;
end $function$;

create or replace function public.validate_football_eight_match()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  elapsed integer;
  tied boolean;
  half_minutes integer;
  mode text;
  event_local_score integer;
  event_visitor_score integer;
begin
  if not exists (select 1 from public.fixtures f join public.tournaments t on t.id = f.tournament_id
    join public.sport_modalities m on m.id = t.modality_id where f.id = new.fixture_id and public.football_bracket_modality(m.code)) then return new; end if;
  select s.half_duration_minutes, s.tiebreak_mode
    into half_minutes, mode
  from public.tournament_competition_settings s
  join public.fixtures f on f.tournament_id = s.tournament_id
  where f.id = new.fixture_id;
  mode := coalesce(mode, 'extra_time');

  -- Usa los eventos persistidos como fuente oficial del marcador.
  select coalesce(sum(event_row.points) filter (where event_row.team_id = new.local_team_id), 0),
    coalesce(sum(event_row.points) filter (where event_row.team_id = new.visitor_team_id), 0)
    into event_local_score, event_visitor_score
  from public.match_events event_row
  where event_row.match_id = new.id
    and event_row.event_type in ('goal', 'penalty_kick')
    and not event_row.is_corrected;

  new.local_score := event_local_score;
  new.visitor_score := event_visitor_score;
  tied := event_local_score = event_visitor_score;

  if old.match_phase <> 'regular' and new.match_phase = 'regular' then raise exception 'No se puede volver al tiempo reglamentario.'; end if;
  if new.period like 'extra_%' and new.match_phase = 'regular' then raise exception 'El tiempo extra requiere la fase extra_time.'; end if;
  if (new.period like 'extra_%' or new.match_phase = 'extra_time') and mode <> 'extra_time' then raise exception 'Este torneo no tiene tiempo extra: el empate se define por penales.'; end if;
  elapsed := coalesce(old.elapsed_seconds, 0) + case when old.status = 'live' and not old.is_paused and old.started_at is not null
    then greatest(0, floor(extract(epoch from now() - old.started_at))::integer) else 0 end;
  if old.status = 'finished' and (new.local_score, new.visitor_score, new.status, new.shootout_local_score, new.shootout_visitor_score)
    is distinct from (old.local_score, old.visitor_score, old.status, old.shootout_local_score, old.shootout_visitor_score) then
    raise exception 'No se puede modificar un resultado final de la llave.';
  end if;
  if old.period = 'first_half' and new.period = 'second_half' then
    if elapsed < half_minutes * 60 and not new.early_finish_confirmed then
      raise exception 'El primer tiempo aún no ha terminado.';
    end if;
    new.is_paused := true; new.started_at := now(); new.elapsed_seconds := 0;
    new.early_finish_confirmed := false;
  end if;
  if old.period = 'second_half' and old.is_paused and not new.is_paused then
    new.started_at := now(); new.elapsed_seconds := 0;
  end if;
  if new.match_phase = 'extra_time' and old.match_phase <> 'extra_time' then
    if old.period <> 'second_half' or old.is_paused
      or (elapsed < half_minutes * 60 and not new.early_finish_confirmed)
      or not tied then
      raise exception 'El tiempo extra requiere empate al terminar el tiempo reglamentario.';
    end if;
    new.extra_time_seconds := 0;
    new.early_finish_confirmed := false;
  end if;
  -- Del primer al segundo tiempo extra: pasa por el descanso (pausado).
  if old.period = 'extra_first_half' and new.period = 'extra_second_half' then
    if old.is_paused then raise exception 'El primer tiempo extra aún no ha empezado.'; end if;
    new.extra_time_seconds := elapsed;
    new.is_paused := true; new.started_at := now(); new.elapsed_seconds := 0;
  end if;
  if old.period = 'extra_second_half' and old.is_paused and not new.is_paused then
    new.started_at := now(); new.elapsed_seconds := 0;
  end if;
  if old.period = 'extra_second_half' and new.period = 'extra_first_half' then
    raise exception 'No se puede volver al primer tiempo extra.';
  end if;
  if new.match_phase = 'penalty_shootout' and old.match_phase <> 'penalty_shootout' then
    if mode = 'penalties' then
      if old.match_phase <> 'regular' or old.period <> 'second_half' or old.is_paused
        or (elapsed < half_minutes * 60 and not new.early_finish_confirmed) or not tied then
        raise exception 'Los penales requieren empate al terminar el tiempo reglamentario.';
      end if;
      new.extra_time_seconds := 0;
    else
      if old.match_phase <> 'extra_time' or old.period <> 'extra_second_half' or old.is_paused or not tied then
        raise exception 'Los penales requieren empate al terminar el segundo tiempo extra.';
      end if;
      new.extra_time_seconds := coalesce(old.extra_time_seconds, 0) + elapsed;
    end if;
    new.early_finish_confirmed := false;
  end if;
  if new.status = 'finished' and old.status <> 'finished' then
    if old.match_phase = 'penalty_shootout' then
      if not tied or new.shootout_local_score is null or new.shootout_visitor_score is null or new.shootout_local_score = new.shootout_visitor_score then
        raise exception 'La tanda de penales debe tener un ganador.';
      end if;
    elsif tied or old.is_paused
      or (old.match_phase = 'regular'
        and (old.period <> 'second_half'
          or (elapsed < half_minutes * 60 and not new.early_finish_confirmed)))
      or (old.match_phase = 'extra_time' and old.period <> 'extra_second_half') then
      raise exception 'Cumple el tiempo reglamentario y registra el desempate antes de finalizar.';
    end if;
    if old.match_phase = 'extra_time' then new.extra_time_seconds := coalesce(old.extra_time_seconds, 0) + elapsed; end if;
    new.early_finish_confirmed := false;
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.register_football_shootout_kick(p_match_id uuid, p_team_id uuid, p_result text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  match_row public.matches%rowtype;
  current_round integer;
  current_round_kicks integer;
  round_kicks integer;
  local_attempts integer;
  visitor_attempts integer;
  local_goals integer;
  visitor_goals integer;
  winner uuid;
begin
  if p_result not in ('goal', 'miss') then
    raise exception 'El resultado del tiro no es válido.';
  end if;

  select m.*
    into match_row
  from public.matches m
  join public.fixtures f on f.id = m.fixture_id
  join public.tournaments t on t.id = f.tournament_id
  join public.sport_modalities modality on modality.id = t.modality_id
  join public.disciplines discipline on discipline.id = t.discipline_id
  where m.id = p_match_id
    and public.tournament_runs_matches(t.id)
    and discipline.code = 'futbol'
    and public.football_bracket_modality(modality.code)
  for update of m;

  if not found then
    raise exception 'No tienes permisos para registrar esta tanda.';
  end if;

  if match_row.status <> 'live'
    or match_row.match_phase <> 'penalty_shootout' then
    raise exception 'El partido no está listo para registrar penales.';
  end if;

  if p_team_id not in (match_row.local_team_id, match_row.visitor_team_id) then
    raise exception 'El equipo no pertenece a este partido.';
  end if;

  select coalesce(max(k.round_number), 0)
    into current_round
  from public.match_shootout_kicks k
  where k.match_id = p_match_id;

  if current_round = 0 then
    current_round := 1;
  else
    select count(*)
      into current_round_kicks
    from public.match_shootout_kicks k
    where k.match_id = p_match_id
      and k.round_number = current_round;

    if current_round_kicks = 2 then
      current_round := current_round + 1;
    elsif exists (
      select 1
      from public.match_shootout_kicks k
      where k.match_id = p_match_id
        and k.round_number = current_round
        and k.team_id = p_team_id
    ) then
      raise exception 'Ese equipo ya registró su tiro en esta ronda.';
    end if;
  end if;

  insert into public.match_shootout_kicks (
    match_id,
    round_number,
    team_id,
    result,
    created_by
  ) values (
    p_match_id,
    current_round,
    p_team_id,
    p_result,
    auth.uid()
  );

  select
    count(*) filter (where k.team_id = match_row.local_team_id),
    count(*) filter (where k.team_id = match_row.visitor_team_id),
    count(*) filter (
      where k.team_id = match_row.local_team_id and k.result = 'goal'
    ),
    count(*) filter (
      where k.team_id = match_row.visitor_team_id and k.result = 'goal'
    )
    into local_attempts, visitor_attempts, local_goals, visitor_goals
  from public.match_shootout_kicks k
  where k.match_id = p_match_id;

  select count(*)
    into round_kicks
  from public.match_shootout_kicks k
  where k.match_id = p_match_id
    and k.round_number = current_round;

  if local_attempts >= 5
    and visitor_attempts >= 5
    and current_round <= 5
    and local_goals <> visitor_goals then
    winner := case
      when local_goals > visitor_goals then match_row.local_team_id
      else match_row.visitor_team_id
    end;
  elsif current_round > 5
    and round_kicks = 2
    and local_goals <> visitor_goals then
    winner := case
      when local_goals > visitor_goals then match_row.local_team_id
      else match_row.visitor_team_id
    end;
  end if;

  update public.matches
  set shootout_local_score = local_goals,
      shootout_visitor_score = visitor_goals,
      status = case when winner is not null then 'finished' else status end,
      is_paused = case when winner is not null then true else is_paused end,
      finished_at = case when winner is not null then now() else finished_at end
  where id = p_match_id;

  return jsonb_build_object(
    'round_number', current_round,
    'local_attempts', local_attempts,
    'visitor_attempts', visitor_attempts,
    'local_goals', local_goals,
    'visitor_goals', visitor_goals,
    'finished', winner is not null,
    'winner_team_id', winner
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.delete_football_eight_bracket(p_tournament_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  perform 1 from public.tournaments t join public.sport_modalities m on m.id = t.modality_id
  join public.disciplines d on d.id = t.discipline_id
  where t.id = p_tournament_id and (t.created_by = auth.uid() or (t.organization_id is not null and public.is_organization_manager(t.organization_id)))
    and d.code = 'futbol' and public.football_bracket_modality(m.code) for update of t;
  if not found then raise exception 'No autorizado o el torneo no es de fútbol por eliminación.'; end if;

  if exists (
    select 1 from public.matches mt join public.fixtures f on f.id = mt.fixture_id
    where f.tournament_id = p_tournament_id and mt.status in ('live', 'finished')
  ) then
    raise exception 'No se puede eliminar la llave: ya hay partidos en juego o finalizados.';
  end if;

  delete from public.tournament_knockout_matches
  where stage_id in (select id from public.tournament_knockout_stages where tournament_id = p_tournament_id);
  delete from public.tournament_knockout_stages where tournament_id = p_tournament_id;
  delete from public.matches where fixture_id in (select id from public.fixtures where tournament_id = p_tournament_id);
  delete from public.fixtures where tournament_id = p_tournament_id;
end $function$;
