-- Borra los 3 torneos de prueba sin dueño ni creador (sin organización, sin equipo organizador, created_by nulo):
-- "Liga Rugby Sevens de prueba", "Liga Rugby Sevens rápido de prueba" y "Liga Rugby Sevens Panamá".
-- Pedido de Edwin el 2026-11-26. Mismo orden que tournaments-organizations-only-migration.sql:
-- reglas de baloncesto, fases de llaves y partidos primero; luego el torneo (cascada: equipos y jugadores temporales).
-- Los equipos no temporales inscritos solo pierden la inscripción. Idempotente.

create temp table if not exists doomed_tournaments on commit drop as
  select id from public.tournaments where organization_id is null and organizer_team_id is null and created_by is null;
delete from public.tournament_basketball_settings where tournament_id in (select id from doomed_tournaments);
delete from public.tournament_knockout_stages where tournament_id in (select id from doomed_tournaments);
delete from public.matches m using public.fixtures f
  where m.fixture_id = f.id and f.tournament_id in (select id from doomed_tournaments);
delete from public.matches m using public.tournament_divisions d
  where m.division_id = d.id and d.tournament_id in (select id from doomed_tournaments);
delete from public.tournaments where id in (select id from doomed_tournaments);
