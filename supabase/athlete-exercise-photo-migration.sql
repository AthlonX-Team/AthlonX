-- Ejercicios propios del atleta: foto de portada, editar y eliminar por completo.
-- Depende de: athlete_exercises, athlete_routine_exercises (FK ejercicio_id con ON DELETE CASCADE),
-- athlete_training_limits(), can_upload_profile_image(text), my_exercises(), my_routines().
-- La foto se sube por /api/archivos/subir (tipo "imagen"): el servidor limita a 5 MB y WebP, JPG o PNG.
-- Las dimensiones (2000 px por lado) las valida la pantalla. El archivo se borra por /api/archivos/borrar.
-- Idempotente: se puede ejecutar varias veces.

alter table public.athlete_exercises add column if not exists foto_url text;

-- Una foto de ejercicio solo es válida si está en la carpeta de esta persona: ejercicio/<id>/<archivo>.
create or replace function public.athlete_exercise_photo_ok(p_url text)
returns boolean
language sql
stable
set search_path = public
as $$
  select p_url ~ ('^https://[^/ ]+/ejercicio/' || auth.uid()::text || '/[A-Za-z0-9._-]+$');
$$;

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

-- Igual que antes, pero cada línea de rutina trae la foto del ejercicio propio. El nombre ya se leía en vivo.
create or replace function public.my_routines()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Inicia sesión.'; end if;
  return jsonb_build_object(
    'limites', public.athlete_training_limits(),
    'rutinas', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'nombre', r.nombre, 'descripcion', r.descripcion,
        'mostrar_en_perfil', r.mostrar_en_perfil, 'actualizada', r.updated_at,
        'ejercicios', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', e.id, 'posicion', e.posicion,
            'slug', e.catalogo_slug, 'ejercicio_id', e.ejercicio_id,
            'nombre', coalesce(c.nombre, a.nombre),
            'grupo', coalesce(c.grupo, a.grupo),
            'equipo', coalesce(c.equipo, a.equipo),
            'imagenes', coalesce(c.imagenes, '{}'),
            'foto_url', a.foto_url,
            'series', e.series, 'repeticiones', e.repeticiones,
            'peso', e.peso, 'unidad', e.unidad, 'descanso_seg', e.descanso_seg) order by e.posicion)
          from public.athlete_routine_exercises e
          left join public.exercise_catalog c on c.slug = e.catalogo_slug
          left join public.athlete_exercises a on a.id = e.ejercicio_id
          where e.routine_id = r.id), '[]'::jsonb)
      ) order by r.updated_at desc)
      from public.athlete_routines r where r.athlete_id = auth.uid()), '[]'::jsonb)
  );
end;
$$;

-- Crear un ejercicio propio, ahora con foto opcional. Con p_foto_url por defecto, las llamadas anteriores siguen funcionando.
drop function if exists public.save_athlete_exercise(text, text, text, text);
create or replace function public.save_athlete_exercise(
  p_nombre text,
  p_grupo text,
  p_equipo text,
  p_notas text default null,
  p_foto_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_limite integer := (public.athlete_training_limits() ->> 'propios')::int;
  v_usados integer;
begin
  if auth.uid() is null then raise exception 'Inicia sesión.'; end if;
  if coalesce(trim(p_nombre), '') = '' then raise exception 'Ponle un nombre al ejercicio.'; end if;
  if p_foto_url is not null and not public.athlete_exercise_photo_ok(p_foto_url) then raise exception 'La foto no es válida.'; end if;
  select count(*) into v_usados from public.athlete_exercises where athlete_id = auth.uid();
  if v_usados >= v_limite then
    raise exception 'Llegaste al límite de % ejercicios propios de tu plan.%', v_limite,
      case when (public.athlete_training_limits() ->> 'pro')::boolean then '' else ' Con Atleta Pro, hasta 300.' end;
  end if;
  insert into public.athlete_exercises (athlete_id, nombre, grupo, equipo, notas, foto_url)
  values (auth.uid(), trim(p_nombre), p_grupo, nullif(trim(coalesce(p_equipo, '')), ''), nullif(trim(coalesce(p_notas, '')), ''), p_foto_url)
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.save_athlete_exercise(text, text, text, text, text) from public, anon;
grant execute on function public.save_athlete_exercise(text, text, text, text, text) to authenticated;

-- Edita un ejercicio propio. Sin p_foto_url conserva la foto; con p_quitar_foto la borra.
-- Devuelve la foto que dejó de usarse (si la hay), para que la pantalla borre su archivo.
drop function if exists public.update_athlete_exercise(uuid, text, text, text, text, boolean);
create or replace function public.update_athlete_exercise(
  p_id uuid,
  p_nombre text,
  p_grupo text,
  p_equipo text,
  p_foto_url text default null,
  p_quitar_foto boolean default false
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_anterior text;
begin
  if auth.uid() is null then raise exception 'Inicia sesión.'; end if;
  if coalesce(trim(p_nombre), '') = '' then raise exception 'Ponle un nombre al ejercicio.'; end if;
  if p_grupo not in ('pecho', 'espalda', 'pierna', 'hombro', 'brazo', 'core', 'cardio') then
    raise exception 'El grupo del ejercicio no es válido.';
  end if;
  if p_foto_url is not null and not public.athlete_exercise_photo_ok(p_foto_url) then raise exception 'La foto no es válida.'; end if;

  select foto_url into v_anterior from public.athlete_exercises where id = p_id and athlete_id = auth.uid() for update;
  if not found then raise exception 'No se encontró el ejercicio.'; end if;

  update public.athlete_exercises
  set nombre = trim(p_nombre),
      grupo = p_grupo,
      equipo = nullif(trim(coalesce(p_equipo, '')), ''),
      foto_url = case when p_quitar_foto then null else coalesce(p_foto_url, foto_url) end
  where id = p_id;

  if p_quitar_foto or (p_foto_url is not null and p_foto_url is distinct from v_anterior) then
    return v_anterior;
  end if;
  return null;
end;
$$;

revoke all on function public.update_athlete_exercise(uuid, text, text, text, text, boolean) from public, anon;
grant execute on function public.update_athlete_exercise(uuid, text, text, text, text, boolean) to authenticated;

-- Elimina el ejercicio por completo. Sus líneas en rutinas se borran solas (ON DELETE CASCADE).
-- Devuelve su foto, para que la pantalla borre el archivo.
create or replace function public.delete_athlete_exercise(p_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_foto text;
begin
  if auth.uid() is null then raise exception 'Inicia sesión.'; end if;
  delete from public.athlete_exercises where id = p_id and athlete_id = auth.uid() returning foto_url into v_foto;
  if not found then raise exception 'No se encontró el ejercicio.'; end if;
  return v_foto;
end;
$$;

revoke all on function public.delete_athlete_exercise(uuid) from public, anon;
grant execute on function public.delete_athlete_exercise(uuid) to authenticated;
