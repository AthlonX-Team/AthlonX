-- AthlonX: logo de los equipos no registrados de un torneo (2026-12-09).
-- El formulario "Añadir equipo no registrado" ahora sube la imagen a R2 en la carpeta torneo/<id>. Los torneos son de
-- organizaciones: además de quien creó el torneo, pueden subir ahí los administradores de la organización dueña.
-- Parte de la definición vigente de can_upload_profile_image y solo cambia la regla de 'torneo'. Idempotente.

CREATE OR REPLACE FUNCTION public.can_upload_profile_image(object_name text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  parts text[];
  kind text;
  owner_id text;
begin
  if auth.uid() is null then return false; end if;
  parts := storage.foldername(object_name);
  if array_length(parts, 1) is null or array_length(parts, 1) < 2 then return false; end if;
  kind := parts[1];
  owner_id := parts[2];

  if kind = 'persona' then return owner_id = auth.uid()::text; end if;
  if kind = 'ejercicio' then return owner_id = auth.uid()::text; end if;
  if owner_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false; end if;

  if kind = 'jugador' then
    return exists (select 1 from public.players p where p.id = owner_id::uuid and p.user_id = auth.uid());
  end if;
  if kind = 'equipo' then
    return exists (
      select 1 from public.teams t
      where t.id = owner_id::uuid
        and (t.created_by = auth.uid()
          or (t.organization_id is not null and public.is_organization_manager(t.organization_id)))
    );
  end if;
  if kind = 'organizacion' then
    return public.is_organization_manager(owner_id::uuid);
  end if;
  if kind = 'torneo' then
    return exists (select 1 from public.tournaments t where t.id = owner_id::uuid
      and (t.created_by = auth.uid() or (t.organization_id is not null and public.is_organization_manager(t.organization_id))));
  end if;
  return false;
end;
$function$;
