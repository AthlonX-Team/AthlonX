-- Editar los ejercicios propios del atleta y ponerles una foto personalizada.
-- Depende de: athlete_exercises, my_exercises(), athlete_training_limits(), can_upload_profile_image(text).
-- La foto se sube por /api/archivos/subir (tipo "imagen"), que ya limita el peso a 5 MB y acepta WebP, JPG y PNG.
-- Las dimensiones (2000 px por lado) las valida la pantalla antes de subir.
-- Idempotente: se puede ejecutar varias veces.

alter table public.athlete_exercises add column if not exists foto_url text;

-- Misma función de siempre, con una carpeta más: ejercicio/<id de la persona>/<archivo>.
create or replace function public.can_upload_profile_image(object_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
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
    return exists (select 1 from public.tournaments t where t.id = owner_id::uuid and t.created_by = auth.uid());
  end if;
  return false;
end;
$$;

-- Igual que antes, pero los ejercicios propios devuelven también su foto.
create or replace function public.my_exercises()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_limites jsonb := public.athlete_training_limits();
begin
  if auth.uid() is null then raise exception 'Inicia sesión.'; end if;
  return jsonb_build_object(
    'limites', v_limites,
    'propios_usados', (select count(*) from public.athlete_exercises where athlete_id = auth.uid()),
    'catalogo', coalesce((
      select jsonb_agg(jsonb_build_object(
        'slug', slug, 'nombre', nombre, 'grupo', grupo, 'equipo', equipo,
        'nivel', nivel, 'musculos', musculos, 'imagenes', imagenes) order by nombre)
      from public.exercise_catalog where activo), '[]'::jsonb),
    'propios', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', id, 'nombre', nombre, 'grupo', grupo, 'equipo', equipo, 'notas', notas, 'foto_url', foto_url) order by nombre)
      from public.athlete_exercises where athlete_id = auth.uid()), '[]'::jsonb)
  );
end;
$$;

-- Edita un ejercicio propio. Sin p_foto_url conserva la foto actual; con p_quitar_foto la borra.
create or replace function public.update_athlete_exercise(
  p_id uuid,
  p_nombre text,
  p_grupo text,
  p_equipo text,
  p_foto_url text default null,
  p_quitar_foto boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Inicia sesión.'; end if;
  if coalesce(trim(p_nombre), '') = '' then raise exception 'Ponle un nombre al ejercicio.'; end if;
  if p_grupo not in ('pecho', 'espalda', 'pierna', 'hombro', 'brazo', 'core', 'cardio') then
    raise exception 'El grupo del ejercicio no es válido.';
  end if;
  -- La foto tiene que estar en la carpeta de esta persona.
  if p_foto_url is not null and p_foto_url !~ ('^https://[^/ ]+/ejercicio/' || auth.uid()::text || '/[A-Za-z0-9._-]+$') then
    raise exception 'La foto no es válida.';
  end if;

  update public.athlete_exercises
  set nombre = trim(p_nombre),
      grupo = p_grupo,
      equipo = nullif(trim(coalesce(p_equipo, '')), ''),
      foto_url = case when p_quitar_foto then null else coalesce(p_foto_url, foto_url) end
  where id = p_id and athlete_id = auth.uid();

  if not found then raise exception 'No se encontró el ejercicio.'; end if;
end;
$$;

revoke all on function public.update_athlete_exercise(uuid, text, text, text, text, boolean) from public, anon;
grant execute on function public.update_athlete_exercise(uuid, text, text, text, text, boolean) to authenticated;
