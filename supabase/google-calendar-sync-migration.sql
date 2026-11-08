-- Google Calendar: conexión por persona y sincronización en los dos sentidos.
-- AthlonX crea un calendario "AthlonX" en la cuenta de Google de la persona y solo trabaja sobre ese calendario.
-- Los secretos (ID y secreto del cliente de Google, secreto interno y dirección del sitio) viven en el Vault de Supabase.
-- El servidor de AthlonX (rutas /api/google/*) usa la clave de servicio; ninguna de estas tablas es visible desde el navegador.
-- Idempotente: se puede volver a ejecutar.

create extension if not exists pg_net with schema extensions;

-- 1) Tablas -----------------------------------------------------------------------------------------

create table if not exists public.google_calendar_connections (
  user_id uuid primary key references auth.users(id) on delete cascade,
  google_email text,
  refresh_token text not null,
  access_token text,
  access_token_expires_at timestamptz,
  calendar_id text,
  sync_token text,
  channel_id text,
  channel_resource_id text,
  channel_token text,
  channel_expires_at timestamptz,
  sync_lock_at timestamptz,
  status text not null default 'active' check (status in ('active', 'error')),
  last_error text,
  last_synced_at timestamptz,
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.google_oauth_states (
  state text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Enlace entre un evento de AthlonX y su copia en el calendario de Google de cada persona.
-- kind 'ignored': evento creado en Google que no entró a AthlonX (por ejemplo, por el límite del plan Free).
create table if not exists public.google_event_links (
  user_id uuid not null references auth.users(id) on delete cascade,
  source text check (source in ('personal', 'team', 'organization')),
  event_id uuid,
  google_event_id text not null,
  kind text not null default 'linked' check (kind in ('linked', 'ignored')),
  pushed_hash text,
  updated_at timestamptz not null default now(),
  primary key (user_id, google_event_id)
);
create unique index if not exists google_event_links_event_idx on public.google_event_links (user_id, source, event_id) where event_id is not null;
create index if not exists google_event_links_by_event_idx on public.google_event_links (source, event_id);

-- Cola de cambios de AthlonX que hay que llevar a Google.
create table if not exists public.google_sync_queue (
  id bigint generated always as identity primary key,
  source text not null check (source in ('personal', 'team', 'organization')),
  event_id uuid not null,
  action text not null check (action in ('upsert', 'delete')),
  attempts integer not null default 0,
  claimed_at timestamptz,
  processed_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);
create index if not exists google_sync_queue_pending_idx on public.google_sync_queue (id) where processed_at is null;

alter table public.google_calendar_connections enable row level security;
alter table public.google_oauth_states enable row level security;
alter table public.google_event_links enable row level security;
alter table public.google_sync_queue enable row level security;
revoke all on public.google_calendar_connections, public.google_oauth_states, public.google_event_links, public.google_sync_queue from anon, authenticated;

-- 2) Estado visible para la persona (sin tokens) ----------------------------------------------------

create or replace function public.google_calendar_status()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select jsonb_build_object('connected', true, 'email', c.google_email, 'status', c.status,
      'connected_at', c.connected_at, 'last_synced_at', c.last_synced_at, 'last_error', c.last_error)
    from public.google_calendar_connections c where c.user_id = auth.uid()
  ), jsonb_build_object('connected', false));
$$;
revoke all on function public.google_calendar_status() from public, anon;
grant execute on function public.google_calendar_status() to authenticated;

-- 3) Quién puede conectar (plan Pro) y qué eventos ve cada persona ---------------------------------

create or replace function public.google_calendar_allowed(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case coalesce((select u.raw_user_meta_data ->> 'account_type' from auth.users u where u.id = p_user), 'persona')
    when 'equipo' then exists (select 1 from public.teams t where t.created_by = p_user and public.platform_team_feature(t.id, 'sincronizacion'))
    when 'organizacion' then exists (select 1 from public.organizations o where o.created_by = p_user and public.platform_org_feature(o.id, 'sincronizacion'))
    else coalesce(public.persona_flag(p_user, 'calendario_pro'), false)
  end;
$$;

-- Igual que calendar_team_event_visible, pero para una persona concreta (no la sesión actual).
create or replace function public.calendar_team_event_visible_for(p_user uuid, p_team uuid, p_audience text, p_division uuid, p_users uuid[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (
    exists (select 1 from public.team_user_memberships m where m.team_id = p_team and m.user_id = p_user and m.status = 'active')
    or exists (select 1 from public.team_players tp join public.players pl on pl.id = tp.player_id where tp.team_id = p_team and pl.user_id = p_user)
    or exists (select 1 from public.teams t where t.id = p_team and t.created_by = p_user)
  ) and (
    coalesce(p_audience, 'team') = 'team'
    or exists (select 1 from public.teams t where t.id = p_team and t.created_by = p_user)
    or exists (select 1 from public.team_user_memberships m where m.team_id = p_team and m.user_id = p_user and m.status = 'active'
               and m.role in ('owner', 'directivo', 'entrenador', 'staff'))
    or (p_audience = 'division' and exists (select 1 from public.team_players tp join public.players pl on pl.id = tp.player_id
               where tp.team_id = p_team and tp.division_id = p_division and pl.user_id = p_user))
    or (p_audience = 'person' and p_user = any(coalesce(p_users, '{}'::uuid[])))
  );
$$;

-- Eventos de AthlonX que ve una persona (filas base, con su repetición). Se llevan a su calendario de Google.
create or replace function public.google_events_for_user(p_user uuid)
returns table (source text, id uuid, title text, description text, location text, starts_at timestamptz, ends_at timestamptz,
  all_day boolean, repeat_rule text, repeat_until timestamptz, owner_name text, created_by uuid)
language sql
stable
security definer
set search_path = public
as $$
  select 'personal', pa.id, pa.title, pa.description, pa.location, pa.starts_at, pa.ends_at, pa.all_day, pa.repeat_rule, pa.repeat_until,
    null::text, pa.user_id
  from public.personal_activities pa
  where pa.user_id = p_user and (pa.repeat_rule <> 'none' or pa.ends_at > now() - interval '30 days')
  union all
  select 'team', e.id, e.title, e.description, e.location, e.starts_at, e.ends_at, e.all_day, e.repeat_rule, e.repeat_until,
    t.name, e.created_by
  from public.team_calendar_events e
  join public.teams t on t.id = e.team_id
  where (e.repeat_rule <> 'none' or e.ends_at > now() - interval '30 days')
    and public.calendar_team_event_visible_for(p_user, e.team_id, e.audience, e.division_id, e.audience_user_ids)
  union all
  select 'organization', e.id, e.title, e.description, e.location, e.starts_at, e.ends_at, e.all_day, e.repeat_rule, e.repeat_until,
    o.name, e.created_by
  from public.organization_calendar_events e
  join public.organizations o on o.id = e.organization_id
  where (e.repeat_rule <> 'none' or e.ends_at > now() - interval '30 days')
    and (exists (select 1 from public.organization_members m where m.organization_id = e.organization_id and m.user_id = p_user and m.status = 'active')
         or o.created_by = p_user);
$$;

-- Un evento concreto (para llevarlo a Google), sin depender de quién lo ve.
create or replace function public.google_event_payload(p_source text, p_event uuid)
returns table (source text, id uuid, title text, description text, location text, starts_at timestamptz, ends_at timestamptz,
  all_day boolean, repeat_rule text, repeat_until timestamptz, owner_name text, created_by uuid)
language sql
stable
security definer
set search_path = public
as $$
  select 'personal', pa.id, pa.title, pa.description, pa.location, pa.starts_at, pa.ends_at, pa.all_day, pa.repeat_rule, pa.repeat_until, null::text, pa.user_id
  from public.personal_activities pa where p_source = 'personal' and pa.id = p_event
  union all
  select 'team', e.id, e.title, e.description, e.location, e.starts_at, e.ends_at, e.all_day, e.repeat_rule, e.repeat_until, t.name, e.created_by
  from public.team_calendar_events e join public.teams t on t.id = e.team_id where p_source = 'team' and e.id = p_event
  union all
  select 'organization', e.id, e.title, e.description, e.location, e.starts_at, e.ends_at, e.all_day, e.repeat_rule, e.repeat_until, o.name, e.created_by
  from public.organization_calendar_events e join public.organizations o on o.id = e.organization_id where p_source = 'organization' and e.id = p_event;
$$;

-- Personas con Google conectado que ven un evento.
create or replace function public.google_event_viewers(p_source text, p_event uuid)
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select c.user_id from public.google_calendar_connections c
  where c.status = 'active' and c.calendar_id is not null
    and exists (select 1 from public.google_events_for_user(c.user_id) g where g.source = p_source and g.id = p_event);
$$;

-- 4) Cambios que vienen de Google -------------------------------------------------------------------

-- Evento nuevo creado en el calendario "AthlonX" de Google: entra como actividad personal "Otro",
-- respetando el límite del plan (Free: 5 al mes). Si no cabe, queda ignorado y no se muestra en AthlonX.
create or replace function public.google_import_event(p_user uuid, p_google_id text, p_title text, p_description text, p_location text,
  p_starts timestamptz, p_ends timestamptz, p_all_day boolean, p_repeat text, p_repeat_until timestamptz, p_hash text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limit integer;
  v_used integer;
  v_type uuid;
  v_id uuid;
begin
  if exists (select 1 from public.google_event_links l where l.user_id = p_user and l.google_event_id = p_google_id) then
    return null;
  end if;
  select p.personal_activity_monthly_limit into v_limit from public.plans p
  where p.code = coalesce((select ap.plan_code from public.account_plans ap where ap.account_type = 'persona' and ap.account_id = p_user
                           and (ap.ends_at is null or ap.ends_at > now())), 'libre');
  select count(*) into v_used from public.personal_activities x where x.user_id = p_user and x.created_at >= date_trunc('month', now());
  if v_limit is not null and v_used >= v_limit then
    insert into public.google_event_links (user_id, google_event_id, kind, pushed_hash) values (p_user, p_google_id, 'ignored', p_hash)
    on conflict (user_id, google_event_id) do nothing;
    return null;
  end if;
  select t.id into v_type from public.personal_event_types t where t.user_id = p_user and t.default_key = 'other' limit 1;
  insert into public.personal_activities (user_id, title, description, location, event_type, type_id, starts_at, ends_at, all_day,
    repeat_rule, repeat_until, reminder_minutes)
  values (p_user, coalesce(nullif(trim(p_title), ''), 'Evento de Google'), nullif(trim(coalesce(p_description, '')), ''),
    nullif(trim(coalesce(p_location, '')), ''), 'other', v_type, p_starts, greatest(p_ends, p_starts), coalesce(p_all_day, false),
    coalesce(p_repeat, 'none'), case when coalesce(p_repeat, 'none') = 'none' then null else p_repeat_until end, array[240])
  returning id into v_id;
  insert into public.google_event_links (user_id, source, event_id, google_event_id, kind, pushed_hash)
  values (p_user, 'personal', v_id, p_google_id, 'linked', p_hash);
  return v_id;
end;
$$;

-- Cambio o borrado hecho en Google sobre un evento enlazado. Solo quien creó el evento puede cambiarlo
-- (en una actividad personal, su dueño). Devuelve 'applied' o 'forbidden'.
create or replace function public.google_apply_change(p_user uuid, p_source text, p_event uuid, p_delete boolean, p_title text,
  p_description text, p_location text, p_starts timestamptz, p_ends timestamptz, p_all_day boolean, p_repeat text,
  p_repeat_until timestamptz, p_hash text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner uuid;
begin
  select g.created_by into v_owner from public.google_event_payload(p_source, p_event) g;
  if v_owner is null or v_owner <> p_user then
    return 'forbidden';
  end if;
  if p_delete then
    delete from public.google_event_links l where l.user_id = p_user and l.source = p_source and l.event_id = p_event;
    if p_source = 'personal' then delete from public.personal_activities where id = p_event;
    elsif p_source = 'team' then delete from public.team_calendar_events where id = p_event;
    else delete from public.organization_calendar_events where id = p_event; end if;
    return 'applied';
  end if;
  update public.google_event_links set pushed_hash = p_hash, updated_at = now()
  where user_id = p_user and source = p_source and event_id = p_event;
  if p_source = 'personal' then
    update public.personal_activities set title = coalesce(nullif(trim(p_title), ''), title), description = nullif(trim(coalesce(p_description, '')), ''),
      location = nullif(trim(coalesce(p_location, '')), ''), starts_at = p_starts, ends_at = greatest(p_ends, p_starts), all_day = coalesce(p_all_day, false),
      repeat_rule = coalesce(p_repeat, 'none'), repeat_until = case when coalesce(p_repeat, 'none') = 'none' then null else p_repeat_until end
    where id = p_event;
  elsif p_source = 'team' then
    update public.team_calendar_events set title = coalesce(nullif(trim(p_title), ''), title), description = nullif(trim(coalesce(p_description, '')), ''),
      location = nullif(trim(coalesce(p_location, '')), ''), starts_at = p_starts, ends_at = greatest(p_ends, p_starts),
      repeat_rule = coalesce(p_repeat, 'none'), repeat_until = case when coalesce(p_repeat, 'none') = 'none' then null else p_repeat_until end
    where id = p_event;
  else
    update public.organization_calendar_events set title = coalesce(nullif(trim(p_title), ''), title), description = nullif(trim(coalesce(p_description, '')), ''),
      location = nullif(trim(coalesce(p_location, '')), ''), starts_at = p_starts, ends_at = greatest(p_ends, p_starts),
      repeat_rule = coalesce(p_repeat, 'none'), repeat_until = case when coalesce(p_repeat, 'none') = 'none' then null else p_repeat_until end
    where id = p_event;
  end if;
  return 'applied';
end;
$$;

-- 5) Cola: reservar trabajo pendiente y bloqueo por persona ----------------------------------------

create or replace function public.google_claim_queue(p_limit integer default 50)
returns setof public.google_sync_queue
language sql
security definer
set search_path = public
as $$
  update public.google_sync_queue q set claimed_at = now(), attempts = q.attempts + 1
  where q.id in (
    select id from public.google_sync_queue
    where processed_at is null and attempts < 5 and (claimed_at is null or claimed_at < now() - interval '5 minutes')
    order by id limit p_limit for update skip locked
  )
  returning q.*;
$$;

create or replace function public.google_try_lock(p_user uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.google_calendar_connections set sync_lock_at = now()
  where user_id = p_user and (sync_lock_at is null or sync_lock_at < now() - interval '2 minutes');
  return found;
end;
$$;

-- 6) Configuración desde el Vault (solo para el servidor) -------------------------------------------

create or replace function public.google_sync_config()
returns jsonb
language sql
stable
security definer
set search_path = public, vault
as $$
  select jsonb_build_object(
    'client_id', (select decrypted_secret from vault.decrypted_secrets where name = 'google_client_id'),
    'client_secret', (select decrypted_secret from vault.decrypted_secrets where name = 'google_client_secret'),
    'sync_secret', (select decrypted_secret from vault.decrypted_secrets where name = 'google_sync_secret'),
    'site_url', (select decrypted_secret from vault.decrypted_secrets where name = 'athlonx_site_url')
  );
$$;

-- Llama al servidor de AthlonX (sin esperar respuesta). Si falta la configuración, no hace nada: la tarea programada recupera.
create or replace function public.google_sync_ping(p_path text)
returns void
language plpgsql
security definer
set search_path = public, vault, extensions
as $$
declare
  v_site text := (select decrypted_secret from vault.decrypted_secrets where name = 'athlonx_site_url');
  v_secret text := (select decrypted_secret from vault.decrypted_secrets where name = 'google_sync_secret');
begin
  if v_site is null or v_secret is null then return; end if;
  perform net.http_post(
    url := rtrim(v_site, '/') || p_path,
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-athlonx-sync', v_secret),
    timeout_milliseconds := 5000
  );
exception when others then
  return;
end;
$$;

-- Funciones de servidor: solo la clave de servicio.
revoke all on function public.google_calendar_allowed(uuid), public.calendar_team_event_visible_for(uuid, uuid, text, uuid, uuid[]),
  public.google_events_for_user(uuid), public.google_event_payload(text, uuid), public.google_event_viewers(text, uuid),
  public.google_import_event(uuid, text, text, text, text, timestamptz, timestamptz, boolean, text, timestamptz, text),
  public.google_apply_change(uuid, text, uuid, boolean, text, text, text, timestamptz, timestamptz, boolean, text, timestamptz, text),
  public.google_claim_queue(integer), public.google_try_lock(uuid), public.google_sync_config(), public.google_sync_ping(text)
  from public, anon, authenticated;
grant execute on function public.google_calendar_allowed(uuid), public.google_events_for_user(uuid), public.google_event_payload(text, uuid),
  public.google_event_viewers(text, uuid),
  public.google_import_event(uuid, text, text, text, text, timestamptz, timestamptz, boolean, text, timestamptz, text),
  public.google_apply_change(uuid, text, uuid, boolean, text, text, text, timestamptz, timestamptz, boolean, text, timestamptz, text),
  public.google_claim_queue(integer), public.google_try_lock(uuid), public.google_sync_config()
  to service_role;

-- 7) Disparadores: cada cambio de un evento entra a la cola y avisa al servidor --------------------

create or replace function public.google_enqueue_event_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_source text := case tg_table_name when 'personal_activities' then 'personal' when 'team_calendar_events' then 'team' else 'organization' end;
begin
  if not exists (select 1 from public.google_calendar_connections) then
    return coalesce(new, old);
  end if;
  insert into public.google_sync_queue (source, event_id, action)
  values (v_source, coalesce(new.id, old.id), case when tg_op = 'DELETE' then 'delete' else 'upsert' end);
  perform public.google_sync_ping('/api/google/sync');
  return coalesce(new, old);
end;
$$;

drop trigger if exists google_sync_personal on public.personal_activities;
create trigger google_sync_personal after insert or update or delete on public.personal_activities
for each row execute function public.google_enqueue_event_change();
drop trigger if exists google_sync_team on public.team_calendar_events;
create trigger google_sync_team after insert or update or delete on public.team_calendar_events
for each row execute function public.google_enqueue_event_change();
drop trigger if exists google_sync_org on public.organization_calendar_events;
create trigger google_sync_org after insert or update or delete on public.organization_calendar_events
for each row execute function public.google_enqueue_event_change();

-- 8) Tarea programada: cada 15 minutos renueva los avisos de Google, procesa la cola y recupera cambios.
select cron.unschedule(jobid) from cron.job where jobname = 'google-calendar-sync';
select cron.schedule('google-calendar-sync', '*/15 * * * *', $$ select public.google_sync_ping('/api/google/cron') $$);

-- 9) Limpieza de estados de conexión viejos (más de 1 hora) en la misma tarea.
select cron.unschedule(jobid) from cron.job where jobname = 'google-oauth-states-cleanup';
select cron.schedule('google-oauth-states-cleanup', '7 * * * *', $$ delete from public.google_oauth_states where created_at < now() - interval '1 hour' $$);

-- 10) Permisos del servidor (clave de servicio) sobre las tablas de Google. En este proyecto las tablas nuevas
--     no reciben este permiso de forma automática.
grant select, insert, update, delete on public.google_calendar_connections, public.google_oauth_states,
  public.google_event_links, public.google_sync_queue to service_role;
