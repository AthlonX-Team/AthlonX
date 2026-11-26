-- La tabla tournament_staff_grants no tenía ningún GRANT: la política "tournament_staff_grants_select" existía,
-- pero cualquier lectura desde la app fallaba con "permission denied for table tournament_staff_grants"
-- (tarjeta "Torneos que gestionas", botón Editar en Búsqueda). Solo lectura: la política limita a los permisos
-- propios, los que uno otorgó o los de torneos que uno creó. Otorgar y revocar siguen por grant_tournament_staff
-- y revoke_tournament_staff_grant (security definer). Idempotente.
grant select on public.tournament_staff_grants to authenticated;
