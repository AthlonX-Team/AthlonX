-- Invitaciones pendientes de un equipo con nombre, usuario y foto de la persona invitada.
-- Hace falta porque profiles solo permite leer el propio perfil: el panel no podía mostrar a la persona invitada.
-- Depende de: affiliation_requests, team_user_memberships, profiles.
-- Idempotente: se puede ejecutar varias veces.

create or replace function public.get_team_pending_invitations(p_team_id uuid)
returns table (
  id uuid,
  target_user_id uuid,
  full_name text,
  username text,
  avatar_url text,
  role text,
  role_label text,
  division_id uuid
)
language sql
stable
security definer
set search_path = public
as $$
  select
    request.id,
    request.target_user_id,
    profile.full_name,
    profile.username,
    profile.avatar_url,
    request.role,
    request.role_label,
    request.division_id
  from public.affiliation_requests request
  left join public.profiles profile on profile.id = request.target_user_id
  where request.source_team_id = p_team_id
    and request.status = 'pending'
    and exists (
      select 1
      from public.team_user_memberships manager
      where manager.team_id = p_team_id
        and manager.user_id = auth.uid()
        and manager.role in ('owner', 'directivo')
        and manager.status = 'active'
    )
  order by request.created_at;
$$;

revoke all on function public.get_team_pending_invitations(uuid) from public, anon;
grant execute on function public.get_team_pending_invitations(uuid) to authenticated;
