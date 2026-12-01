-- Cerrar el acceso directo a profile_directory y profile_affiliation_labels.
-- El asesor de Supabase las marcaba como "Security Definer View" (crítico): al ser vistas del dueño (postgres) se
-- saltaban la seguridad por filas de profiles, y cualquier usuario con sesión podía leerlas por la API:
--   * profile_directory: nombre y foto de todos los perfiles, incluidos los que no son buscables (16 de 16, 6 no buscables).
--   * profile_affiliation_labels: quién pertenece a qué equipo u organización, y con qué rol.
-- La aplicación no las lee directamente. profile_directory no la usa ninguna función ni vista; profile_affiliation_labels
-- la usan solo get_public_profile, get_public_persona_profile, search_directory y search_directory_filtered, todas
-- security definer con dueño postgres, que salta la seguridad por filas: siguen funcionando sin permiso de lectura.
-- Depende de: profile_directory, profile_affiliation_labels. Reversible: se pueden volver a conceder los permisos.
-- Idempotente: se puede ejecutar varias veces.

-- Con security_invoker las vistas respetan la seguridad por filas de quien las consulta, no la de su dueño.
alter view public.profile_directory set (security_invoker = true);
alter view public.profile_affiliation_labels set (security_invoker = true);

-- Y nadie de la API las lee directamente. service_role y postgres conservan sus permisos.
revoke all on public.profile_directory from public, anon, authenticated;
revoke all on public.profile_affiliation_labels from public, anon, authenticated;
