-- Nadie del staff registra medidas ni resultados de su propio perfil de jugador.
-- Refuerza la regla de la interfaz en la base de datos. Idempotente.

drop policy if exists player_measurements_write on public.player_measurements;
create policy player_measurements_write on public.player_measurements
  for all to authenticated
  using (
    public.is_team_staff(team_id)
    and not exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  )
  with check (
    public.is_team_staff(team_id)
    and not exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  );

drop policy if exists stat_test_results_write on public.stat_test_results;
create policy stat_test_results_write on public.stat_test_results
  for all to authenticated
  using (
    public.is_team_staff(team_id)
    and not exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  )
  with check (
    public.is_team_staff(team_id)
    and not exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  );
