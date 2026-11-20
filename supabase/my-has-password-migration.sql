-- AthlonX: saber si la cuenta tiene contraseña, sin exponerla. Las cuentas creadas con Google no tienen;
-- si después crean una, el proveedor sigue diciendo "google", por eso se mira la contraseña guardada.
-- Idempotente.
create or replace function public.my_has_password()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select coalesce((select coalesce(u.encrypted_password, '') <> '' from auth.users u where u.id = auth.uid()), false);
$$;

revoke all on function public.my_has_password() from public, anon;
grant execute on function public.my_has_password() to authenticated;
