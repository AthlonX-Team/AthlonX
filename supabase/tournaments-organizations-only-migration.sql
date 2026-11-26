-- Torneos solo para organizaciones (pedido de Edwin, 2026-11-26).
-- 1) Borra los torneos que organizó una cuenta de equipo (sin organización). En cascada se van sus partidos,
--    fixtures, divisiones, inscripciones y los equipos y jugadores temporales creados dentro del torneo.
--    Los equipos reales inscritos solo pierden la inscripción.
-- 2) Solo un administrador de la organización (dueño o directivo, también de una organización superior)
--    puede crear torneos, tanto por inserción directa como con create_basketball_tournament.
-- 3) Quita de los planes de equipo el texto de torneos rápidos.
-- Depende de: tournaments, is_organization_manager(uuid), create_basketball_tournament(jsonb, jsonb), plans.
-- Idempotente: se puede volver a ejecutar.

-- Primero los partidos y las llaves de esos torneos: sus jugadas apuntan a los equipos temporales del torneo
-- (sin cascada), y si el torneo se borra primero, el borrado del equipo temporal choca con ellas.
create temp table if not exists doomed_tournaments on commit drop as
  select id from public.tournaments where organization_id is null and organizer_team_id is not null;
-- Los torneos de baloncesto 3x3 tienen triggers que bloquean borrar su cuadro publicado (guard_basketball_*).
-- Todos se activan si el torneo tiene tournament_basketball_settings, así que en los torneos que se van a borrar
-- se quitan primero sus reglas; los demás torneos siguen protegidos.
delete from public.tournament_basketball_settings where tournament_id in (select id from doomed_tournaments);
delete from public.tournament_knockout_stages where tournament_id in (select id from doomed_tournaments);
delete from public.matches m using public.fixtures f
  where m.fixture_id = f.id and f.tournament_id in (select id from doomed_tournaments);
delete from public.matches m using public.tournament_divisions d
  where m.division_id = d.id and d.tournament_id in (select id from doomed_tournaments);
delete from public.tournaments where id in (select id from doomed_tournaments);

drop policy if exists "Authorized accounts can create tournaments" on public.tournaments;
drop policy if exists "Organizations can create tournaments" on public.tournaments;
create policy "Organizations can create tournaments" on public.tournaments
  for insert to authenticated
  with check (organization_id is not null and public.is_organization_manager(organization_id));

CREATE OR REPLACE FUNCTION public.create_basketball_tournament(p_values jsonb, p_settings jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare tid uuid; did uuid; mid uuid; oid uuid:=(p_values->>'organization_id')::uuid; teamid uuid:=(p_values->>'organizer_team_id')::uuid;
begin
  if auth.uid() is null then raise exception 'Debes iniciar sesión.'; end if;
  -- Solo las organizaciones crean torneos (Edwin, 2026-11-26). Antes también podía un equipo.
  if oid is null then raise exception 'Solo las cuentas de organización pueden crear torneos.'; end if;
  if teamid is not null then raise exception 'Selecciona un perfil organizador.'; end if;
  if oid is not null and not exists(select 1 from organizations o where o.id=oid and (o.created_by=auth.uid() or exists(
    select 1 from organization_members x where x.organization_id=o.id and x.user_id=auth.uid() and x.status='active' and x.role in('owner','directivo')
  ))) then raise exception 'No puedes administrar esta organización.'; end if;
  if teamid is not null and not exists(select 1 from teams x where x.id=teamid and (x.created_by=auth.uid() or exists(
    select 1 from team_user_memberships tm where tm.team_id=x.id and tm.user_id=auth.uid() and tm.status='active' and tm.role in('owner','directivo')
  ))) then raise exception 'No puedes administrar este equipo.'; end if;
  if nullif(trim(p_values->>'name'),'') is null or nullif(p_values->>'start_date','') is null or nullif(p_values->>'end_date','') is null then raise exception 'Completa el nombre y las fechas.'; end if;
  if (p_values->>'end_date')::date<(p_values->>'start_date')::date then raise exception 'Revisa las fechas del torneo.'; end if;
  select id into did from disciplines where code='baloncesto' and is_active;
  select id into mid from sport_modalities where discipline_id=did and code='3x3' and is_active;
  if mid is null then raise exception 'Baloncesto 3x3 no está disponible.'; end if;
  insert into tournaments(name,slug,season,start_date,end_date,country,location,status,is_quick,created_by,organization_id,organizer_team_id,discipline_id,modality_id)
    values(trim(p_values->>'name'),'basket-3x3-'||gen_random_uuid(),extract(year from(p_values->>'start_date')::date)::text,
      (p_values->>'start_date')::date,(p_values->>'end_date')::date,'Panamá',null,'draft',coalesce((p_values->>'is_quick')::boolean,false),auth.uid(),oid,teamid,did,mid) returning id into tid;
  insert into tournament_divisions(tournament_id,name,sort_order) values(tid,'Primera división',0);
  perform save_basketball_settings(tid,p_settings);
  return (select jsonb_build_object('id',id,'slug',slug) from tournaments where id=tid);
end $function$;

update public.plans p
set features = coalesce((
  select jsonb_agg(x.f order by x.ord)
  from jsonb_array_elements(p.features) with ordinality as x(f, ord)
  where x.f #>> '{}' not in ('1 torneo rápido activo, hasta 8 equipos', 'Torneos rápidos y ligas sin límite')
), '[]'::jsonb)
where p.code in ('team_free', 'team_elite');
