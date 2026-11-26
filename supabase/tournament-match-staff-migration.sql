-- Staff de torneo (permiso "arbitro" vigente en tournament_staff_grants) puede dirigir los partidos.
-- Pedido de Edwin (2026-11-26): solo los partidos (estado, reloj, marcador, jugadas, alineaciones, cambios y penales).
-- Datos del torneo, equipos, divisiones, fixtures y crear o borrar partidos siguen siendo solo del creador.
-- Antes el permiso se guardaba pero ninguna política ni función lo usaba.
-- Depende de: tournaments, tournament_staff_grants, fixtures, matches, match_events, fixture_players, substitution_requests
-- y de las funciones de partido que aquí se reemplazan. Idempotente.

-- Creador del torneo, o persona con permiso de árbitro vigente (no revocado, dentro de sus fechas).
create or replace function public.tournament_runs_matches(p_tournament uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and (
    exists (select 1 from public.tournaments t where t.id = p_tournament and t.created_by = auth.uid())
    or exists (
      select 1 from public.tournament_staff_grants g
      where g.tournament_id = p_tournament and g.staff_user_id = auth.uid() and g.role = 'arbitro'
        and g.revoked_at is null and g.starts_at <= now() and g.ends_at > now()
    )
  );
$$;
revoke all on function public.tournament_runs_matches(uuid) from public, anon;
grant execute on function public.tournament_runs_matches(uuid) to authenticated;

-- Partidos: actualizar (estado, reloj, marcador). Crear y borrar siguen siendo del creador.
drop policy if exists "Tournament owners can update matches" on public.matches;
drop policy if exists "Tournament match staff can update matches" on public.matches;
create policy "Tournament match staff can update matches" on public.matches for update to authenticated
  using (exists (select 1 from public.fixtures f where f.id = matches.fixture_id and public.tournament_runs_matches(f.tournament_id))) with check (exists (select 1 from public.fixtures f where f.id = matches.fixture_id and public.tournament_runs_matches(f.tournament_id)));

-- Jugadas: anotar y borrar. Editar sigue limitado a quien la anotó.
drop policy if exists "Tournament owners can create match events" on public.match_events;
drop policy if exists "Tournament match staff can create match events" on public.match_events;
create policy "Tournament match staff can create match events" on public.match_events for insert to authenticated
  with check (created_by = auth.uid() and exists (select 1 from public.matches m join public.fixtures f on f.id = m.fixture_id where m.id = match_events.match_id and public.tournament_runs_matches(f.tournament_id)));
drop policy if exists "Tournament owners can delete match events" on public.match_events;
drop policy if exists "Tournament match staff can delete match events" on public.match_events;
create policy "Tournament match staff can delete match events" on public.match_events for delete to authenticated
  using (exists (select 1 from public.matches m join public.fixtures f on f.id = m.fixture_id where m.id = match_events.match_id and public.tournament_runs_matches(f.tournament_id)));

-- Alineaciones del partido.
drop policy if exists "Tournament owners can create fixture players" on public.fixture_players;
drop policy if exists "Tournament match staff can create fixture players" on public.fixture_players;
create policy "Tournament match staff can create fixture players" on public.fixture_players for insert to authenticated
  with check (exists (select 1 from public.fixtures f where f.id = fixture_players.fixture_id and public.tournament_runs_matches(f.tournament_id)));
drop policy if exists "Tournament owners can update fixture players" on public.fixture_players;
drop policy if exists "Tournament match staff can update fixture players" on public.fixture_players;
create policy "Tournament match staff can update fixture players" on public.fixture_players for update to authenticated
  using (exists (select 1 from public.fixtures f where f.id = fixture_players.fixture_id and public.tournament_runs_matches(f.tournament_id))) with check (exists (select 1 from public.fixtures f where f.id = fixture_players.fixture_id and public.tournament_runs_matches(f.tournament_id)));
drop policy if exists "Tournament owners can delete fixture players" on public.fixture_players;
drop policy if exists "Tournament match staff can delete fixture players" on public.fixture_players;
create policy "Tournament match staff can delete fixture players" on public.fixture_players for delete to authenticated
  using (exists (select 1 from public.fixtures f where f.id = fixture_players.fixture_id and public.tournament_runs_matches(f.tournament_id)));

-- Solicitudes de cambio: el staff las resuelve.
drop policy if exists "Tournament owners can delete substitution requests" on public.substitution_requests;
drop policy if exists "Tournament match staff can delete substitution requests" on public.substitution_requests;
create policy "Tournament match staff can delete substitution requests" on public.substitution_requests for delete to authenticated
  using (exists (select 1 from public.matches m join public.fixtures f on f.id = m.fixture_id where m.id = substitution_requests.match_id and public.tournament_runs_matches(f.tournament_id)));

-- Funciones de partido: mismo permiso.
CREATE OR REPLACE FUNCTION public.basketball_match_action(p_match_id uuid, p_version integer, p_action text, p_team_id uuid DEFAULT NULL::uuid, p_event_type text DEFAULT NULL::text, p_player_id uuid DEFAULT NULL::uuid, p_event_id uuid DEFAULT NULL::uuid, p_reason text DEFAULT NULL::text, p_player_in uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare t tournaments%rowtype; m matches%rowtype; s tournament_basketball_settings%rowtype; sec integer; value integer;
begin
  select t0.* into t from tournaments t0 join fixtures f on f.tournament_id=t0.id join matches x on x.fixture_id=f.id
    join tournament_basketball_settings c on c.tournament_id=t0.id where x.id=p_match_id and public.tournament_runs_matches(t0.id) for update of t0;
  if not found then raise exception 'No autorizado.'; end if;
  select * into m from matches where id=p_match_id for update;
  select * into s from tournament_basketball_settings where tournament_id=t.id;
  if p_version is distinct from m.basketball_version then raise exception 'El partido cambió. Actualiza antes de repetir la acción.'; end if;
  if m.status in('finished','cancelled') then raise exception 'El partido está cerrado.'; end if;
  sec:=m.elapsed_seconds+case when m.status='live' and not m.is_paused and m.started_at is not null then greatest(0,floor(extract(epoch from(clock_timestamp()-m.started_at)))::integer) else 0 end;
  if p_action='start' then
    if t.status='draft' then raise exception 'Publica el torneo antes de iniciar partidos.'; end if;
    if (m.status='live' and not m.is_paused) or (m.match_phase='regular' and sec>=s.period_minutes*60) then raise exception 'El reloj no puede iniciarse en este estado.'; end if;
    if exists(select 1 from matches x join fixtures f on f.id=x.fixture_id where f.tournament_id=t.id and x.id<>m.id and x.status='live') then raise exception 'Ya hay un partido en curso en la única cancha.'; end if;
    if m.status='scheduled' then
      insert into fixture_players(fixture_id,team_id,player_id,shirt_number,is_substitute)
      select m.fixture_id,roster.team_id,roster.player_id,coalesce(p.shirt_number,0),roster.number>3 from (
        select team_id,r.player_id,row_number() over(partition by team_id order by r.is_substitute,r.player_id) as number
        from unnest(array[m.local_team_id,m.visitor_team_id]) team_id cross join lateral basketball_roster(t.id,team_id) r
      ) roster join players p on p.id=roster.player_id on conflict(fixture_id,player_id) do nothing;
    end if;
    update matches set status='live',is_paused=false,started_at=clock_timestamp() where id=m.id;
    update tournaments set status='in_progress' where id=t.id;
  elsif p_action='pause' then
    if m.status<>'live' or m.is_paused then raise exception 'El reloj ya está detenido.'; end if;
    update matches set is_paused=true,elapsed_seconds=sec,started_at=null where id=m.id;
  elsif p_action='end_period' then
    if m.status<>'live' or m.match_phase<>'regular' then raise exception 'Solo se puede finalizar el tiempo reglamentario en juego.'; end if;
    if m.local_score=m.visitor_score then
      update matches set match_phase='extra_time',period='extra_first_half',is_paused=true,elapsed_seconds=0,started_at=null,first_half_seconds=sec,early_finish_confirmed=true where id=m.id;
    else
      update matches set status='finished',is_paused=true,elapsed_seconds=sec,started_at=null,finished_at=clock_timestamp(),early_finish_confirmed=true where id=m.id;
    end if;
  elsif p_action='end_block' then
    if m.status<>'live' or m.match_phase<>'extra_time' or m.is_paused then raise exception 'Solo se puede finalizar un bloque de prórroga en juego.'; end if;
    update matches set is_paused=true,elapsed_seconds=0,started_at=null where id=m.id;
  elsif p_action='overtime' then
    if m.match_phase<>'regular' or sec<s.period_minutes*60 or m.local_score<>m.visitor_score then raise exception 'Se requiere empate al terminar el periodo.'; end if;
    update matches set match_phase='extra_time',period='extra_first_half',is_paused=true,elapsed_seconds=0,started_at=null,first_half_seconds=sec where id=m.id;
  elsif p_action='event' then
    value:=case p_event_type when 'basket_inside' then 1 when 'basket_outside' then 2 when 'basket_free_throw' then 1 when 'basket_foul' then 0 end;
    if value is null then raise exception 'Evento inválido.'; end if;
    insert into match_events(match_id,team_id,player_id,event_type,points,match_second,created_by)
      values(m.id,p_team_id,p_player_id,p_event_type,value,sec,auth.uid());
  elsif p_action='correct' then
    if nullif(trim(p_reason),'') is null then raise exception 'Indica el motivo.'; end if;
    insert into match_event_corrections(match_event_id,match_id,event_type,points_removed,corrected_by,reason)
      select id,match_id,event_type,points,auth.uid(),trim(p_reason) from match_events where id=p_event_id and match_id=m.id and not is_corrected;
    if not found then raise exception 'El evento no existe o ya fue corregido.'; end if;
    update match_events set is_corrected=true,correction_reason=trim(p_reason),corrected_by=auth.uid(),corrected_at=now() where id=p_event_id and match_id=m.id;
  elsif p_action='substitute' then
    if m.status<>'live' or not m.is_paused then raise exception 'Las sustituciones se realizan durante una pausa.'; end if;
    if p_team_id is null or p_team_id not in(m.local_team_id,m.visitor_team_id) or not exists(select 1 from fixture_players where fixture_id=m.fixture_id and team_id=p_team_id and player_id=p_player_id and not is_substitute)
      or not exists(select 1 from fixture_players where fixture_id=m.fixture_id and team_id=p_team_id and player_id=p_player_in and is_substitute) then raise exception 'Selecciona un jugador en cancha y un suplente del mismo equipo.'; end if;
    update fixture_players set is_substitute=true where fixture_id=m.fixture_id and team_id=p_team_id and player_id=p_player_id;
    update fixture_players set is_substitute=false where fixture_id=m.fixture_id and team_id=p_team_id and player_id=p_player_in;
    update matches set basketball_version=basketball_version+1 where id=m.id;
  elsif p_action='finish' then
    update matches set status='finished',is_paused=true,elapsed_seconds=sec,started_at=null,finished_at=clock_timestamp() where id=m.id;
  else raise exception 'Acción inválida.';
  end if;
end $function$;

CREATE OR REPLACE FUNCTION public.complete_fixture_substitution(p_match_id uuid, p_fixture_id uuid, p_team_id uuid, p_player_out_id uuid, p_player_in_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_request_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión para realizar un cambio';
  end if;

  if not exists (
    select 1
    from public.matches m
    join public.fixtures f on f.id = m.fixture_id
    join public.tournaments t on t.id = f.tournament_id
    where m.id = p_match_id
      and f.id = p_fixture_id
      and public.tournament_runs_matches(t.id)
  ) then
    raise exception 'Solo el creador del torneo puede realizar cambios';
  end if;

  if not exists (
    select 1
    from public.fixture_players fp
    where fp.fixture_id = p_fixture_id
      and fp.team_id = p_team_id
      and fp.player_id = p_player_out_id
      and fp.is_substitute = false
  ) then
    raise exception 'El jugador seleccionado no está en cancha';
  end if;

  if not exists (
    select 1
    from public.fixture_players fp
    where fp.fixture_id = p_fixture_id
      and fp.team_id = p_team_id
      and fp.player_id = p_player_in_id
      and fp.is_substitute = true
  ) then
    raise exception 'El jugador seleccionado no es un suplente disponible';
  end if;

  update public.fixture_players
  set is_substitute = true
  where fixture_id = p_fixture_id
    and team_id = p_team_id
    and player_id = p_player_out_id;

  update public.fixture_players
  set is_substitute = false
  where fixture_id = p_fixture_id
    and team_id = p_team_id
    and player_id = p_player_in_id;

  insert into public.substitution_requests (
    match_id,
    team_id,
    player_out_id,
    player_in_id,
    status,
    requested_by,
    attended_by,
    completed_at
  )
  values (
    p_match_id,
    p_team_id,
    p_player_out_id,
    p_player_in_id,
    'completed',
    auth.uid(),
    auth.uid(),
    now()
  )
  returning id into v_request_id;

  return v_request_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.correct_match_scoring_event(p_event_id uuid, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  event_row public.match_events%rowtype;
  match_row public.matches%rowtype;
  tournament_id_value uuid;
  discipline_code_value text;
begin
  if nullif(trim(coalesce(p_reason, '')), '') is null then
    raise exception 'El motivo de la corrección es obligatorio';
  end if;

  select source_event.* into event_row
  from public.match_events source_event
  where source_event.id = p_event_id;

  if event_row.id is null then
    raise exception 'El evento no existe';
  end if;

  select source_match.* into match_row
  from public.matches source_match
  where source_match.id = event_row.match_id;

  select fixture.tournament_id, discipline.code
    into tournament_id_value, discipline_code_value
  from public.fixtures fixture
  join public.tournaments tournament on tournament.id = fixture.tournament_id
  join public.disciplines discipline on discipline.id = tournament.discipline_id
  where fixture.id = match_row.fixture_id;

  if discipline_code_value = 'futbol'
    and event_row.event_type not in ('goal', 'penalty_kick') then
    raise exception 'Este evento no pertenece a la puntuación de fútbol';
  end if;

  if discipline_code_value <> 'futbol'
    and event_row.event_type not in ('try', 'conversion', 'penalty') then
    raise exception 'Este evento no pertenece a la puntuación de rugby';
  end if;

  if event_row.is_corrected then
    raise exception 'Este evento ya fue corregido';
  end if;

  if not exists (
    select 1
    from public.tournaments tournament
    where tournament.id = tournament_id_value
      and public.tournament_runs_matches(tournament.id)
  ) then
    raise exception 'No tienes permisos para corregir este evento';
  end if;

  insert into public.match_event_corrections (
    match_event_id, match_id, event_type, points_removed, corrected_by, reason
  ) values (
    event_row.id, event_row.match_id, event_row.event_type,
    event_row.points, auth.uid(), trim(p_reason)
  );

  update public.match_events
  set is_corrected = true,
    correction_reason = trim(p_reason),
    corrected_by = auth.uid(),
    corrected_at = now()
  where id = event_row.id;
end;
$function$;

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
    and modality.code = 'futbol-8'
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

CREATE OR REPLACE FUNCTION public.get_basketball_tournament(p_tournament_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare t tournaments%rowtype; result jsonb;
begin
  select * into t from tournaments where id=p_tournament_id and (created_by=auth.uid() or public.tournament_runs_matches(id) or(is_public and status in('published','in_progress','finished')));
  if not found then raise exception 'Este torneo no está disponible.'; end if;
  select jsonb_build_object('settings',to_jsonb(s),'can_manage',coalesce(t.created_by=auth.uid(),false),'can_run_matches',public.tournament_runs_matches(t.id),
    'stages',coalesce((select jsonb_agg(to_jsonb(st) order by st.round_number) from tournament_knockout_stages st where st.tournament_id=t.id),'[]'::jsonb),
    'bracket',coalesce((select jsonb_agg(to_jsonb(b) order by st.round_number,b.position) from tournament_knockout_matches b join tournament_knockout_stages st on st.id=b.stage_id where st.tournament_id=t.id),'[]'::jsonb),
    'matches',coalesce((select jsonb_agg(to_jsonb(m) order by m.fixture_order,m.scheduled_time) from matches m join fixtures f on f.id=m.fixture_id where f.tournament_id=t.id),'[]'::jsonb),
    'teams',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'division_id',tt.division_id,
      'roster',coalesce((select jsonb_agg(to_jsonb(r)) from basketball_roster(t.id,x.id) r),'[]'::jsonb)) order by x.name) from tournament_teams tt join teams x on x.id=tt.team_id where tt.tournament_id=t.id),'[]'::jsonb),
    'lineups',coalesce((select jsonb_agg(to_jsonb(fp)) from fixture_players fp join fixtures f on f.id=fp.fixture_id where f.tournament_id=t.id),'[]'::jsonb),
    'events',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'match_id',e.match_id,'team_id',e.team_id,'player_id',e.player_id,'event_type',e.event_type,'points',e.points,'match_second',e.match_second,'is_corrected',e.is_corrected,'correction_reason',e.correction_reason) order by e.created_at desc)
      from match_events e join matches m on m.id=e.match_id join fixtures f on f.id=m.fixture_id where f.tournament_id=t.id),'[]'::jsonb)
  ) into result from tournament_basketball_settings s where s.tournament_id=t.id;
  if result is null then raise exception 'Falta configurar el torneo 3x3.'; end if;
  return result;
end $function$;
