-- Entrenamiento del atleta: catálogo de ejercicios, ejercicios propios y rutinas.
-- Las series, repeticiones, peso y descanso viven en la LÍNEA DE LA RUTINA, no en el
-- ejercicio: así «Press de banca» es uno solo y puede ir 5×5 en una rutina y 3×12 en otra.
-- Límites del plan Free: 3 rutinas, 8 ejercicios por rutina y 15 ejercicios propios.
-- Con atleta_pro no hay límite (hay topes técnicos altos para que nadie reviente la pantalla).

-- Catálogo de AthlonX. Lo mantiene la plataforma; el atleta solo lee.
create table if not exists public.exercise_catalog (
  slug text primary key,
  nombre text not null,
  nombre_en text,
  grupo text not null check (grupo in ('pecho', 'espalda', 'pierna', 'hombro', 'brazo', 'core', 'cardio')),
  equipo text not null,
  nivel text,
  musculos text[] not null default '{}',
  secundarios text[] not null default '{}',
  imagenes text[] not null default '{}',
  activo boolean not null default true
);
alter table public.exercise_catalog enable row level security;
drop policy if exists exercise_catalog_read on public.exercise_catalog;
create policy exercise_catalog_read on public.exercise_catalog
  for select to authenticated using (activo);

-- Ejercicios que crea el atleta.
create table if not exists public.athlete_exercises (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  grupo text not null check (grupo in ('pecho', 'espalda', 'pierna', 'hombro', 'brazo', 'core', 'cardio')),
  equipo text,
  notas text,
  created_at timestamptz not null default now()
);
create index if not exists athlete_exercises_athlete_idx on public.athlete_exercises (athlete_id);
alter table public.athlete_exercises enable row level security;
drop policy if exists athlete_exercises_own on public.athlete_exercises;
create policy athlete_exercises_own on public.athlete_exercises
  for all to authenticated using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());

create table if not exists public.athlete_routines (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  descripcion text,
  mostrar_en_perfil boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists athlete_routines_athlete_idx on public.athlete_routines (athlete_id);
alter table public.athlete_routines enable row level security;
drop policy if exists athlete_routines_own on public.athlete_routines;
create policy athlete_routines_own on public.athlete_routines
  for all to authenticated using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());

-- Línea de rutina: aquí viven series, repeticiones, peso y descanso.
create table if not exists public.athlete_routine_exercises (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references public.athlete_routines(id) on delete cascade,
  posicion integer not null,
  catalogo_slug text references public.exercise_catalog(slug) on delete set null,
  ejercicio_id uuid references public.athlete_exercises(id) on delete cascade,
  series integer check (series between 1 and 20),
  repeticiones text,
  peso numeric check (peso >= 0),
  unidad text check (unidad in ('kg', 'lb')),
  descanso_seg integer check (descanso_seg between 0 and 900),
  constraint athlete_routine_exercises_origen check (catalogo_slug is not null or ejercicio_id is not null)
);
create index if not exists athlete_routine_exercises_rutina_idx on public.athlete_routine_exercises (routine_id, posicion);
alter table public.athlete_routine_exercises enable row level security;
drop policy if exists athlete_routine_exercises_own on public.athlete_routine_exercises;
create policy athlete_routine_exercises_own on public.athlete_routine_exercises
  for all to authenticated
  using (exists (select 1 from public.athlete_routines r where r.id = routine_id and r.athlete_id = auth.uid()))
  with check (exists (select 1 from public.athlete_routines r where r.id = routine_id and r.athlete_id = auth.uid()));

-- En este proyecto las políticas no bastan: hay que dar los permisos de tabla.
grant select on public.exercise_catalog to authenticated;
grant select, insert, update, delete on public.athlete_exercises to authenticated;
grant select, insert, update, delete on public.athlete_routines to authenticated;
grant select, insert, update, delete on public.athlete_routine_exercises to authenticated;

-- Límites por plan. Pro no tiene límite real, solo un tope técnico.
create or replace function public.athlete_training_limits()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case when public.persona_has_flag('atleta_pro')
    then jsonb_build_object('pro', true, 'rutinas', 50, 'por_rutina', 50, 'propios', 300)
    else jsonb_build_object('pro', false, 'rutinas', 3, 'por_rutina', 8, 'propios', 15)
  end;
$$;
revoke all on function public.athlete_training_limits() from public, anon;
grant execute on function public.athlete_training_limits() to authenticated;

-- Catálogo + ejercicios propios, en una sola llamada.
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
        'id', id, 'nombre', nombre, 'grupo', grupo, 'equipo', equipo, 'notas', notas) order by nombre)
      from public.athlete_exercises where athlete_id = auth.uid()), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.my_exercises() from public, anon;
grant execute on function public.my_exercises() to authenticated;

-- Crear un ejercicio propio, respetando el límite del plan.
create or replace function public.save_athlete_exercise(p_nombre text, p_grupo text, p_equipo text, p_notas text default null)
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
  select count(*) into v_usados from public.athlete_exercises where athlete_id = auth.uid();
  if v_usados >= v_limite then
    raise exception 'Llegaste al límite de % ejercicios propios. Con Atleta Pro no hay límite.', v_limite;
  end if;
  insert into public.athlete_exercises (athlete_id, nombre, grupo, equipo, notas)
  values (auth.uid(), trim(p_nombre), p_grupo, nullif(trim(coalesce(p_equipo, '')), ''), nullif(trim(coalesce(p_notas, '')), ''))
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.save_athlete_exercise(text, text, text, text) from public, anon;
grant execute on function public.save_athlete_exercise(text, text, text, text) to authenticated;

-- Mis rutinas con sus ejercicios.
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
revoke all on function public.my_routines() from public, anon;
grant execute on function public.my_routines() to authenticated;

-- Crear o actualizar una rutina completa, con sus líneas.
create or replace function public.save_athlete_routine(
  p_nombre text, p_ejercicios jsonb, p_rutina uuid default null,
  p_descripcion text default null, p_mostrar boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := p_rutina;
  v_limites jsonb := public.athlete_training_limits();
  v_max_rutinas integer := (v_limites ->> 'rutinas')::int;
  v_max_linea integer := (v_limites ->> 'por_rutina')::int;
  v_rutinas integer;
  q jsonb;
  i integer := 0;
begin
  if auth.uid() is null then raise exception 'Inicia sesión.'; end if;
  if coalesce(trim(p_nombre), '') = '' then raise exception 'Ponle un nombre a la rutina.'; end if;
  if jsonb_array_length(coalesce(p_ejercicios, '[]'::jsonb)) = 0 then
    raise exception 'Agrega al menos un ejercicio a la rutina.';
  end if;
  if jsonb_array_length(p_ejercicios) > v_max_linea then
    raise exception 'Una rutina puede tener hasta % ejercicios en tu plan. Con Atleta Pro no hay límite.', v_max_linea;
  end if;

  if v_id is null then
    select count(*) into v_rutinas from public.athlete_routines where athlete_id = auth.uid();
    if v_rutinas >= v_max_rutinas then
      raise exception 'Llegaste al límite de % rutinas. Con Atleta Pro no hay límite.', v_max_rutinas;
    end if;
    insert into public.athlete_routines (athlete_id, nombre, descripcion, mostrar_en_perfil)
    values (auth.uid(), trim(p_nombre), nullif(trim(coalesce(p_descripcion, '')), ''), coalesce(p_mostrar, false))
    returning id into v_id;
  else
    update public.athlete_routines
    set nombre = trim(p_nombre),
        descripcion = nullif(trim(coalesce(p_descripcion, '')), ''),
        mostrar_en_perfil = coalesce(p_mostrar, false),
        updated_at = now()
    where id = v_id and athlete_id = auth.uid();
    if not found then raise exception 'Esta rutina no es tuya.'; end if;
    delete from public.athlete_routine_exercises where routine_id = v_id;
  end if;

  for q in select value from jsonb_array_elements(p_ejercicios) loop
    i := i + 1;
    insert into public.athlete_routine_exercises
      (routine_id, posicion, catalogo_slug, ejercicio_id, series, repeticiones, peso, unidad, descanso_seg)
    values (
      v_id, i,
      nullif(q ->> 'slug', ''),
      nullif(q ->> 'ejercicio_id', '')::uuid,
      nullif(q ->> 'series', '')::int,
      nullif(trim(coalesce(q ->> 'repeticiones', '')), ''),
      nullif(q ->> 'peso', '')::numeric,
      nullif(q ->> 'unidad', ''),
      nullif(q ->> 'descanso_seg', '')::int
    );
  end loop;
  return v_id;
end;
$$;
revoke all on function public.save_athlete_routine(text, jsonb, uuid, text, boolean) from public, anon;
grant execute on function public.save_athlete_routine(text, jsonb, uuid, text, boolean) to authenticated;
