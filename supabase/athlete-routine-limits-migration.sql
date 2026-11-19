-- AthlonX: límites de rutinas del plan Free del atleta (pedido por Edwin el 2026-11-19).
-- Free: 3 rutinas, 6 ejercicios por rutina, 10 ejercicios propios. Atleta Pro: 50, 50 y 300.
-- Los mensajes ya no dicen "sin límite": dan el número real. Idempotente.
-- Antes de aplicarla se comprobó que ninguna rutina tiene más de 6 ejercicios ni nadie más de 10 propios.

create or replace function public.athlete_training_limits()
 returns jsonb
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select case when public.persona_has_flag('atleta_pro')
    then jsonb_build_object('pro', true, 'rutinas', 50, 'por_rutina', 50, 'propios', 300)
    else jsonb_build_object('pro', false, 'rutinas', 3, 'por_rutina', 6, 'propios', 10)
  end;
$function$;

CREATE OR REPLACE FUNCTION public.save_athlete_routine(p_nombre text, p_ejercicios jsonb, p_rutina uuid DEFAULT NULL::uuid, p_descripcion text DEFAULT NULL::text, p_mostrar boolean DEFAULT false)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    raise exception 'Una rutina puede tener hasta % ejercicios en tu plan.%', v_max_linea,
      case when (v_limites ->> 'pro')::boolean then '' else ' Con Atleta Pro, hasta 50.' end;
  end if;

  if v_id is null then
    select count(*) into v_rutinas from public.athlete_routines where athlete_id = auth.uid();
    if v_rutinas >= v_max_rutinas then
      raise exception 'Llegaste al límite de % rutinas de tu plan.%', v_max_rutinas,
        case when (v_limites ->> 'pro')::boolean then '' else ' Con Atleta Pro, hasta 50.' end;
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
$function$;

CREATE OR REPLACE FUNCTION public.save_athlete_exercise(p_nombre text, p_grupo text, p_equipo text, p_notas text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_id uuid;
  v_limite integer := (public.athlete_training_limits() ->> 'propios')::int;
  v_usados integer;
begin
  if auth.uid() is null then raise exception 'Inicia sesión.'; end if;
  if coalesce(trim(p_nombre), '') = '' then raise exception 'Ponle un nombre al ejercicio.'; end if;
  select count(*) into v_usados from public.athlete_exercises where athlete_id = auth.uid();
  if v_usados >= v_limite then
    raise exception 'Llegaste al límite de % ejercicios propios de tu plan.%', v_limite,
      case when (public.athlete_training_limits() ->> 'pro')::boolean then '' else ' Con Atleta Pro, hasta 300.' end;
  end if;
  insert into public.athlete_exercises (athlete_id, nombre, grupo, equipo, notas)
  values (auth.uid(), trim(p_nombre), p_grupo, nullif(trim(coalesce(p_equipo, '')), ''), nullif(trim(coalesce(p_notas, '')), ''))
  returning id into v_id;
  return v_id;
end;
$function$;
