-- Salud del equipo por cargo: lesiones compartidas, disponibilidad y lista de salud de los jugadores
-- las ven el entrenador, el owner y el staff con cargo de médico o fisioterapeuta.
-- Antes bastaba cualquier cargo de staff (utilero, logística, etc.). Idempotente.

-- Cuerpo técnico de salud. La usan team_players_health, set_athlete_availability y la política availability_staff_read.
create or replace function public.is_team_staff(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1 from public.team_user_memberships m
    where m.team_id = p_team and m.user_id = auth.uid() and m.status = 'active'
      and (m.role in ('entrenador', 'owner') or m.staff_position_code in ('medico', 'fisioterapeuta'))
  );
$$;
revoke all on function public.is_team_staff(uuid) from public, anon;
grant execute on function public.is_team_staff(uuid) to authenticated;

-- ¿Puede el usuario actual ver la salud de este atleta? El atleta mismo, o entrenador, owner, médico
-- o fisioterapeuta de un equipo activo donde el atleta también está activo, si el atleta lo compartió.
create or replace function public.can_see_athlete_health(p_athlete uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and (
    auth.uid() = p_athlete
    or (
      exists (select 1 from public.athlete_health_settings s where s.user_id = p_athlete and s.share_injuries)
      and exists (
        select 1
        from public.team_user_memberships viewer
        join public.team_user_memberships athlete on athlete.team_id = viewer.team_id
        where viewer.user_id = auth.uid()
          and viewer.status = 'active'
          and (viewer.role in ('entrenador', 'owner') or viewer.staff_position_code in ('medico', 'fisioterapeuta'))
          and athlete.user_id = p_athlete
          and athlete.status = 'active'
          and athlete.role = 'atleta'
      )
    )
  );
$$;
revoke all on function public.can_see_athlete_health(uuid) from public, anon;
grant execute on function public.can_see_athlete_health(uuid) to authenticated;
