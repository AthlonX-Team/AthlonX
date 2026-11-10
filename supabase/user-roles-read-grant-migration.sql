-- El menú de persona lee los roles del usuario desde user_roles. Sin este permiso la consulta falla en silencio
-- y solo se ven los roles de los equipos (faltan Formaciones y Anuncios del entrenador).
-- La regla de seguridad ya limita la lectura a los propios roles. Idempotente.
grant select on public.user_roles to authenticated;
alter table public.user_roles enable row level security;
drop policy if exists "Users can view their roles" on public.user_roles;
create policy "Users can view their roles" on public.user_roles for select to authenticated using (user_id = auth.uid());
