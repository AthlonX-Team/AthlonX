-- AthlonX: seguridad · el tipo de cuenta no se cambia desde el navegador (auditoría del 2026-12-01).
-- account_type y roles viven en raw_user_meta_data, que la persona puede editar con supabase.auth.updateUser({ data }).
-- La base los usa para decidir qué es cada cuenta (persona, equipo, organización), así que después del registro
-- solo los pueden cambiar las funciones de la base, nunca una petición de Supabase Auth.
-- Supabase Auth escribe como supabase_auth_admin; las migraciones y funciones de la base, como postgres. Idempotente.

create or replace function public.lock_user_account_type()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Sin security definer a propósito: current_user es el rol que hace el cambio.
  if current_user = 'supabase_auth_admin' then
    if old.raw_user_meta_data ? 'account_type' then
      new.raw_user_meta_data := coalesce(new.raw_user_meta_data, '{}'::jsonb)
        || jsonb_build_object('account_type', old.raw_user_meta_data -> 'account_type');
    end if;
    if old.raw_user_meta_data ? 'roles' then
      new.raw_user_meta_data := coalesce(new.raw_user_meta_data, '{}'::jsonb)
        || jsonb_build_object('roles', old.raw_user_meta_data -> 'roles');
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.lock_user_account_type() from public, anon, authenticated;
grant execute on function public.lock_user_account_type() to supabase_auth_admin;

drop trigger if exists lock_user_account_type on auth.users;
create trigger lock_user_account_type
  before update of raw_user_meta_data on auth.users
  for each row execute function public.lock_user_account_type();
