-- Cargos del cuerpo técnico elegidos de una lista y permisos de tests por cargo.
-- 1) Delegado sale del catálogo (no lo usa nadie).
-- 2) Al guardar un miembro con rol staff, el cargo elegido (nombre del catálogo) se guarda también como código.
-- 3) Tests, medidas y resultados los gestionan owner, entrenador, directivo y el staff con cargo de logística,
--    preparador físico, analista, médico o fisioterapeuta. Nadie registra datos de su propio perfil de jugador.
-- Reemplaza a stat-tests-self-write-block-migration.sql, que nunca se aplicó. Idempotente.

delete from public.staff_positions p
where p.code = 'delegado'
  and not exists (select 1 from public.team_user_memberships m where m.staff_position_code = 'delegado');

create or replace function public.set_staff_position_code()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'staff' then
    new.staff_position_code := (
      select sp.code from public.staff_positions sp
      where sp.is_active and lower(sp.name) = lower(trim(coalesce(new.role_label, '')))
      limit 1
    );
  else
    new.staff_position_code := null;
  end if;
  return new;
end;
$$;

drop trigger if exists team_user_memberships_staff_position on public.team_user_memberships;
create trigger team_user_memberships_staff_position
  before insert or update of role, role_label on public.team_user_memberships
  for each row execute function public.set_staff_position_code();

create or replace function public.is_team_test_manager(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1 from public.team_user_memberships m
    where m.team_id = p_team and m.user_id = auth.uid() and m.status = 'active'
      and (
        m.role in ('owner', 'entrenador', 'directivo')
        or m.staff_position_code in ('logistica', 'preparador_fisico', 'analista', 'medico', 'fisioterapeuta')
      )
  );
$$;
revoke all on function public.is_team_test_manager(uuid) from public, anon;
grant execute on function public.is_team_test_manager(uuid) to authenticated;

drop policy if exists stat_tests_write on public.stat_tests;
create policy stat_tests_write on public.stat_tests
  for all to authenticated
  using (team_id is not null and public.is_team_test_manager(team_id))
  with check (team_id is not null and public.is_team_test_manager(team_id));

drop policy if exists player_measurements_write on public.player_measurements;
create policy player_measurements_write on public.player_measurements
  for all to authenticated
  using (
    public.is_team_test_manager(team_id)
    and not exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  )
  with check (
    public.is_team_test_manager(team_id)
    and not exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  );

drop policy if exists stat_test_results_write on public.stat_test_results;
create policy stat_test_results_write on public.stat_test_results
  for all to authenticated
  using (
    public.is_team_test_manager(team_id)
    and not exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  )
  with check (
    public.is_team_test_manager(team_id)
    and not exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  );
