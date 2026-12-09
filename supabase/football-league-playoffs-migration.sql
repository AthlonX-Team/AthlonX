-- AthlonX: fútbol 5 vs 5 y 8 vs 8 por liga (fase de grupos) y liga con fase final (pedido por Edwin el 2026-12-09).
-- Ejemplo: 6 equipos todos contra todos y luego semifinales (1.º vs 4.º, 2.º vs 3.º) y final.
-- 1. La configuración de fútbol admite knockout (2 a 64 equipos en potencia de 2), round_robin y league_playoffs
--    (2 a 64 equipos, 1 a 4 vueltas, fase final de 2, 4 u 8 equipos).
-- 2. Los partidos de la fase de liga pueden terminar empatados (sin tiempo extra ni penales). Los de fase final
--    (cuartos, semifinales y final) y los de la llave directa usan el desempate del torneo.
-- Depende de football-modalities-bracket-migration.sql. Idempotente.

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
    if new.competition_format = 'knockout' then
      if new.max_teams is null or new.max_teams not in (2, 4, 8, 16, 32, 64) then
        raise exception 'El fútbol por eliminación directa admite 2, 4, 8, 16, 32 o 64 equipos.';
      end if;
    elsif new.competition_format in ('round_robin', 'league_playoffs') then
      -- Liga (fase de grupos) de un solo grupo por división; con fase final pasan 2, 4 u 8 equipos.
      if new.max_teams is null or new.max_teams not between 2 and 64 then
        raise exception 'La liga admite de 2 a 64 equipos.';
      end if;
      if coalesce(new.round_robin_legs, 1) not between 1 and 4 then
        raise exception 'La liga se juega de 1 a 4 vueltas.';
      end if;
      if new.competition_format = 'league_playoffs'
        and (new.qualifying_teams_per_group not in (2, 4, 8) or new.qualifying_teams_per_group > new.max_teams) then
        raise exception 'La fase final es de 2, 4 u 8 equipos y no puede superar el máximo de equipos.';
      end if;
    else
      raise exception 'El fútbol se juega por eliminación directa o por liga.';
    end if;
    if rule_id is null then raise exception 'Faltan las reglas de la modalidad.'; end if;
    if new.max_roster_size is not null and on_field is not null and new.max_roster_size < on_field then
      raise exception 'La plantilla máxima no puede ser menor que los % jugadores en cancha.', on_field;
    end if;
    new.modality_rules_id := rule_id;
  end if;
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
  competition text;
  stage text;
  -- Un partido decisivo no puede terminar empatado: llave directa o fase final de una liga.
  decisive boolean;
  event_local_score integer;
  event_visitor_score integer;
begin
  if not exists (select 1 from public.fixtures f join public.tournaments t on t.id = f.tournament_id
    join public.sport_modalities m on m.id = t.modality_id where f.id = new.fixture_id and public.football_bracket_modality(m.code)) then return new; end if;
  select s.half_duration_minutes, s.tiebreak_mode, s.competition_format, f.stage
    into half_minutes, mode, competition, stage
  from public.tournament_competition_settings s
  join public.fixtures f on f.tournament_id = s.tournament_id
  where f.id = new.fixture_id;
  mode := coalesce(mode, 'extra_time');
  decisive := coalesce(competition, 'knockout') = 'knockout' or coalesce(stage, '') in ('quarterfinal', 'semifinal', 'final');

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
  if not decisive and (new.period like 'extra_%' or new.match_phase <> 'regular') then
    raise exception 'En la fase de liga el partido puede terminar empatado: no hay tiempo extra ni penales.';
  end if;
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
    elsif (tied and decisive) or old.is_paused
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
