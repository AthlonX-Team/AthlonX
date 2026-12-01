-- El servidor (clave de servicio) lee y escribe profiles y teams directamente: panel/staff marca la cuenta como
-- no buscable y el aviso de cuota de equipo lee el nombre del equipo. Sin estos permisos esas operaciones fallaban
-- en silencio. Solo el servidor tiene la clave de servicio. Idempotente.
grant select, insert, update on public.profiles to service_role;
grant select, insert, update on public.teams to service_role;

-- storage_uploads: la app la usa con la sesión de la persona (subida y borrado de archivos). Tenía reglas RLS por
-- dueño, pero ningún GRANT, así que cada registro de consumo fallaba en silencio. Las reglas siguen limitando las filas.
grant select, insert, update, delete on public.storage_uploads to authenticated;
