-- Permiso de escritura de archivos de finanzas, en una sola función.
-- Refleja exactamente la política «Team finance files write» de Supabase Storage,
-- para que la ruta que sube a R2 no tenga que repetir la regla: la pregunta.

create or replace function public.can_write_team_finance(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.team_finance_access(p_team)
     and (public.platform_team_feature(p_team, 'comprobantes')
          or public.platform_team_feature(p_team, 'patrocinios'));
$$;
revoke all on function public.can_write_team_finance(uuid) from public, anon;
grant execute on function public.can_write_team_finance(uuid) to authenticated;
