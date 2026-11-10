-- Historial de lesiones (fase 1 de Carga y salud).
-- Reglas acordadas:
--   · El atleta registra sus lesiones: nombre, descripción y recuperación son obligatorias; diagnóstico y alta médica son opcionales.
--   · Sin límite de lesiones en ningún plan.
--   · El cuerpo técnico (entrenador, owner y staff con cargo) ve el historial y los documentos solo si el atleta lo comparte
--     (athlete_health_settings.share_injuries). Si el atleta sale del equipo, pierde el acceso porque se revisa la membresía activa.
--   · Cada vez que alguien del cuerpo técnico abre un documento, queda registrado (injury_access_log).
-- Archivos en el bucket privado health-documents, con ruta <athlete_id>/<injury_id>/<archivo>.
-- Idempotente. Revisado con: team_user_memberships (team_id, user_id, role, status, staff_position_code).

create table if not exists public.athlete_health_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  share_injuries boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.athlete_injuries (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  description text not null check (length(trim(description)) > 0),
  diagnosis_path text,
  recovery text not null check (length(trim(recovery)) > 0),
  discharge_path text,
  status text not null default 'en_recuperacion' check (status in ('activa', 'en_recuperacion', 'de_alta')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists athlete_injuries_athlete_idx on public.athlete_injuries (athlete_id, created_at desc);

create table if not exists public.injury_access_log (
  id bigint generated always as identity primary key,
  injury_id uuid not null references public.athlete_injuries(id) on delete cascade,
  athlete_id uuid not null,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  document text not null check (document in ('diagnosis', 'discharge', 'history')),
  viewed_at timestamptz not null default now()
);
create index if not exists injury_access_log_injury_idx on public.injury_access_log (injury_id, viewed_at desc);

-- ¿Puede el usuario actual ver la salud de este atleta? Es el atleta mismo, o un miembro del cuerpo técnico
-- de un equipo activo donde el atleta también está activo, siempre que el atleta lo haya compartido.
create or replace function public.can_see_athlete_health(p_athlete uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and (
    auth.uid() = p_athlete
    or (
      exists (select 1 from public.athlete_health_settings s where s.user_id = p_athlete and s.share_injuries)
      and exists (
        select 1
        from public.team_user_memberships viewer
        join public.team_user_memberships athlete on athlete.team_id = viewer.team_id
        where viewer.user_id = auth.uid()
          and viewer.status = 'active'
          and (viewer.role in ('entrenador', 'owner') or viewer.staff_position_code is not null)
          and athlete.user_id = p_athlete
          and athlete.status = 'active'
          and athlete.role = 'atleta'
      )
    )
  );
$$;
revoke all on function public.can_see_athlete_health(uuid) from public, anon;
grant execute on function public.can_see_athlete_health(uuid) to authenticated;

-- Registra una consulta de documento por parte del cuerpo técnico (la llama la app antes de abrir el archivo).
create or replace function public.log_injury_access(p_injury uuid, p_document text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_athlete uuid;
begin
  select athlete_id into v_athlete from public.athlete_injuries where id = p_injury;
  if v_athlete is null or not public.can_see_athlete_health(v_athlete) then
    raise exception 'No tienes acceso a esta lesión.';
  end if;
  if auth.uid() <> v_athlete then
    insert into public.injury_access_log (injury_id, athlete_id, viewer_id, document)
    values (p_injury, v_athlete, auth.uid(), p_document);
  end if;
end;
$$;
revoke all on function public.log_injury_access(uuid, text) from public, anon;
grant execute on function public.log_injury_access(uuid, text) to authenticated;

-- Permisos de tabla y políticas (en este proyecto, service_role necesita grants explícitos).
alter table public.athlete_health_settings enable row level security;
alter table public.athlete_injuries enable row level security;
alter table public.injury_access_log enable row level security;

drop policy if exists health_settings_own on public.athlete_health_settings;
create policy health_settings_own on public.athlete_health_settings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists injuries_read on public.athlete_injuries;
create policy injuries_read on public.athlete_injuries for select to authenticated
  using (public.can_see_athlete_health(athlete_id));

drop policy if exists injuries_write_own on public.athlete_injuries;
create policy injuries_write_own on public.athlete_injuries for insert to authenticated
  with check (athlete_id = auth.uid());

drop policy if exists injuries_update_own on public.athlete_injuries;
create policy injuries_update_own on public.athlete_injuries for update to authenticated
  using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());

drop policy if exists injuries_delete_own on public.athlete_injuries;
create policy injuries_delete_own on public.athlete_injuries for delete to authenticated
  using (athlete_id = auth.uid());

drop policy if exists injury_log_athlete_read on public.injury_access_log;
create policy injury_log_athlete_read on public.injury_access_log for select to authenticated
  using (athlete_id = auth.uid());

grant select, insert, update, delete on public.athlete_health_settings to authenticated, service_role;
grant select, insert, update, delete on public.athlete_injuries to authenticated, service_role;
grant select, insert on public.injury_access_log to authenticated, service_role;
grant usage, select on sequence public.injury_access_log_id_seq to authenticated, service_role;

-- Bucket privado para diagnósticos y altas. Solo el atleta sube; el lector se revisa con can_see_athlete_health.
insert into storage.buckets (id, name, public) values ('health-documents', 'health-documents', false)
on conflict (id) do update set public = false;

drop policy if exists health_docs_insert_own on storage.objects;
create policy health_docs_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'health-documents' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists health_docs_read on storage.objects;
create policy health_docs_read on storage.objects for select to authenticated
  using (case when bucket_id = 'health-documents' and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
              then public.can_see_athlete_health(((storage.foldername(name))[1])::uuid) else false end);

drop policy if exists health_docs_delete_own on storage.objects;
create policy health_docs_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'health-documents' and (storage.foldername(name))[1] = auth.uid()::text);
