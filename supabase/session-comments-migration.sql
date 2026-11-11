-- Comentarios del entrenador sobre un entrenamiento del calendario.
-- Las sesiones son eventos del calendario del equipo, repetidos o no, así que el
-- comentario se ata a la FECHA de la ocurrencia, no a la serie entera: el entrenador
-- comenta el entrenamiento del lunes, no todos los lunes.
-- El comentario va a todo el equipo o a una persona.

create table if not exists public.calendar_event_comments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.team_calendar_events(id) on delete cascade,
  occurrence_date date not null,
  author_id uuid not null references auth.users(id) on delete cascade,
  target_user_id uuid references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists calendar_event_comments_evento_idx
  on public.calendar_event_comments (event_id, occurrence_date, created_at desc);

alter table public.calendar_event_comments enable row level security;
grant select on public.calendar_event_comments to authenticated;

-- Quién puede comentar un entrenamiento: el entrenador o el owner del equipo.
create or replace function public.calendar_can_comment(p_event uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.team_calendar_events e
    where e.id = p_event
      and public.calendar_team_role(e.team_id) in ('owner', 'entrenador')
  );
$$;
revoke all on function public.calendar_can_comment(uuid) from public, anon;
grant execute on function public.calendar_can_comment(uuid) to authenticated;

-- Se ve el comentario si es para el equipo y perteneces, o si es para ti,
-- o si eres quien puede comentar (el cuerpo técnico ve todo).
drop policy if exists calendar_event_comments_read on public.calendar_event_comments;
create policy calendar_event_comments_read on public.calendar_event_comments
  for select to authenticated using (
    target_user_id = auth.uid()
    or public.calendar_can_comment(event_id)
    or (target_user_id is null and exists (
          select 1 from public.team_calendar_events e
          join public.team_user_memberships m on m.team_id = e.team_id
          where e.id = event_id and m.user_id = auth.uid() and m.status = 'active'))
  );

create or replace function public.calendar_save_event_comment(
  p_event uuid, p_fecha date, p_body text, p_target uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_team uuid;
begin
  select team_id into v_team from public.team_calendar_events where id = p_event;
  if v_team is null then raise exception 'El entrenamiento no existe.'; end if;
  if not public.calendar_can_comment(p_event) then
    raise exception 'Solo el entrenador o el owner del equipo puede dejar comentarios.';
  end if;
  if coalesce(trim(p_body), '') = '' then raise exception 'Escribe el comentario.'; end if;
  -- A una persona solo si está activa en el equipo.
  if p_target is not null and not exists (
    select 1 from public.team_user_memberships m
    where m.team_id = v_team and m.user_id = p_target and m.status = 'active'
  ) then
    raise exception 'Esa persona no está activa en el equipo.';
  end if;

  insert into public.calendar_event_comments (event_id, occurrence_date, author_id, target_user_id, body)
  values (p_event, p_fecha, auth.uid(), p_target, trim(p_body))
  returning id into v_id;

  -- Aviso a quien corresponda.
  if p_target is not null then
    insert into public.user_notifications (recipient_user_id, title, body)
    values (p_target, 'Comentario de tu entrenador', 'Tu entrenador dejó un comentario sobre el último entrenamiento.');
  else
    insert into public.user_notifications (recipient_user_id, title, body)
    select m.user_id, 'Comentario del entrenador', 'Hay un comentario nuevo sobre el último entrenamiento del equipo.'
    from public.team_user_memberships m
    where m.team_id = v_team and m.status = 'active' and m.role = 'atleta'
      and m.user_id is not null and m.user_id <> auth.uid();
  end if;
  return v_id;
end;
$$;
revoke all on function public.calendar_save_event_comment(uuid, date, text, uuid) from public, anon;
grant execute on function public.calendar_save_event_comment(uuid, date, text, uuid) to authenticated;

create or replace function public.calendar_delete_event_comment(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event uuid;
begin
  select event_id into v_event from public.calendar_event_comments where id = p_id;
  if v_event is null then return; end if;
  if not public.calendar_can_comment(v_event) then
    raise exception 'No puedes borrar este comentario.';
  end if;
  delete from public.calendar_event_comments where id = p_id;
end;
$$;
revoke all on function public.calendar_delete_event_comment(uuid) from public, anon;
grant execute on function public.calendar_delete_event_comment(uuid) to authenticated;

-- Próximo y último entrenamiento del equipo, con mi asistencia y los comentarios.
-- Expande los eventos repetidos igual que calendar_my_feed.
create or replace function public.my_training_sessions(p_team uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if auth.uid() is null then raise exception 'Inicia sesión.'; end if;

  with ocurrencias as (
    select e.id, e.team_id, t.name as equipo, e.title, e.description, e.location,
      e.event_type::text as tipo,
      e.starts_at + occ.shift as inicia,
      e.ends_at + occ.shift as termina,
      ((e.starts_at + occ.shift) at time zone 'America/Panama')::date as fecha,
      a.response as mi_respuesta,
      public.calendar_can_comment(e.id) as puedo_comentar
    from public.team_calendar_events e
    join public.teams t on t.id = e.team_id
    left join public.calendar_attendance a on a.source = 'team' and a.event_id = e.id and a.user_id = auth.uid()
    cross join lateral (
      select n, case e.repeat_rule
                  when 'weekly' then make_interval(weeks => n)
                  when 'monthly' then make_interval(months => n)
                  else make_interval() end as shift
      from generate_series(0, 300) as n where e.repeat_rule <> 'none' or n = 0
    ) occ
    where e.event_type = 'training'
      and (p_team is null or e.team_id = p_team)
      and (e.repeat_until is null or e.starts_at + occ.shift <= e.repeat_until)
      and e.starts_at + occ.shift > now() - interval '60 days'
      and e.starts_at + occ.shift < now() + interval '60 days'
      and exists (select 1 from public.team_user_memberships m
                  where m.team_id = e.team_id and m.user_id = auth.uid() and m.status = 'active')
      and public.calendar_team_event_visible(e.team_id, e.audience, e.division_id, e.audience_user_ids)
  ),
  proximo as (select * from ocurrencias where inicia >= now() order by inicia limit 1),
  ultimo as (select * from ocurrencias where inicia < now() order by inicia desc limit 1)
  select jsonb_build_object(
    'proximo', (select to_jsonb(p) from proximo p),
    'ultimo', (select to_jsonb(u) || jsonb_build_object('comentarios', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', c.id, 'cuerpo', c.body, 'creado', c.created_at,
          'para_mi', c.target_user_id = auth.uid(),
          'para_equipo', c.target_user_id is null,
          'destinatario', coalesce(pd.full_name, ''),
          'autor', coalesce(pa.full_name, 'Entrenador')) order by c.created_at desc)
        from public.calendar_event_comments c
        left join public.profiles pa on pa.id = c.author_id
        left join public.profiles pd on pd.id = c.target_user_id
        where c.event_id = u.id and c.occurrence_date = u.fecha
          -- Esta función es security definer, así que NO se aplica la política de la
          -- tabla: hay que repetir aquí quién puede ver cada comentario. Sin esto, un
          -- atleta vería los comentarios privados dirigidos a sus compañeros.
          and (c.target_user_id is null
               or c.target_user_id = auth.uid()
               or u.puedo_comentar)), '[]'::jsonb))
      from ultimo u)
  ) into v_result;
  return v_result;
end;
$$;
revoke all on function public.my_training_sessions(uuid) from public, anon;
grant execute on function public.my_training_sessions(uuid) to authenticated;
