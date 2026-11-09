-- Lugares (ciudades y distritos) desde GeoNames para el selector de ciudad.
-- La tarea diaria (/api/places/refresh) llena esta tabla para cada país de holiday_countries.
-- Depende de holidays-by-country-migration (holiday_countries, holiday_country_code) y del secreto 'geonames_username' en el Vault. Idempotente.

create table if not exists public.athlonx_places (
  geoname_id bigint primary key,
  country_code text not null,
  name text not null,
  admin1 text,
  admin2 text,
  fcode text,
  lat double precision,
  lng double precision,
  population integer not null default 0,
  search_name text not null,
  updated_at timestamptz not null default now()
);

create index if not exists athlonx_places_country_search on public.athlonx_places (country_code, search_name);

alter table public.athlonx_places enable row level security;
drop policy if exists athlonx_places_read on public.athlonx_places;
create policy athlonx_places_read on public.athlonx_places for select to anon, authenticated using (true);
grant select on public.athlonx_places to anon, authenticated;
grant select, insert, update, delete on public.athlonx_places to service_role;

-- Búsqueda para el selector: primero los que empiezan con el texto, luego los que lo contienen; por población.
create or replace function public.search_places(p_country text, p_query text, p_limit int default 15)
returns table (geoname_id bigint, name text, admin1 text, admin2 text, population integer)
language sql
stable
set search_path = public
as $$
  with q as (
    select lower(translate(trim(coalesce(p_query, '')), 'ÁÉÍÓÚÜÑáéíóúüñ', 'AEIOUUNaeiouun')) as term
  )
  select p.geoname_id, p.name, p.admin1, p.admin2, p.population
  from public.athlonx_places p, q
  where p.country_code = public.holiday_country_code(p_country)
    and (q.term = '' or p.search_name like '%' || q.term || '%')
  order by (q.term <> '' and p.search_name like q.term || '%') desc, p.population desc
  limit greatest(1, least(coalesce(p_limit, 15), 50));
$$;
grant execute on function public.search_places(text, text, int) to anon, authenticated;

-- El servidor también lee el usuario de GeoNames desde el Vault (igual que las demás claves).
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
    'site_url', (select decrypted_secret from vault.decrypted_secrets where name = 'athlonx_site_url'),
    'api_key', (select decrypted_secret from vault.decrypted_secrets where name = 'google_api_key'),
    'geonames_username', (select decrypted_secret from vault.decrypted_secrets where name = 'geonames_username')
  );
$$;
revoke all on function public.google_sync_config() from public, anon, authenticated;
grant execute on function public.google_sync_config() to service_role;

-- Disparo de la carga de lugares con más tiempo de espera (la carga de GeoNames tarda más de 5 segundos).
-- Lo usa la tarea semanal y también se puede llamar a mano. Igual que google_sync_ping, no falla si falta algún secreto.
create or replace function public.places_refresh_ping()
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
    url := rtrim(v_site, '/') || '/api/places/refresh',
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-athlonx-sync', v_secret),
    timeout_milliseconds := 120000
  );
exception when others then
  return;
end;
$$;
revoke all on function public.places_refresh_ping() from public, anon, authenticated;
grant execute on function public.places_refresh_ping() to service_role;

-- Carga semanal (domingos a las 5:17 a. m. UTC).
select cron.unschedule(jobid) from cron.job where jobname = 'places-refresh';
select cron.schedule('places-refresh', '17 5 * * 0', $$ select public.places_refresh_ping() $$);

drop function if exists public.places_refresh_ping();

-- Versión por país: la base dispara una llamada por cada país, para no pasar el límite de llamadas de una sola ejecución.
create or replace function public.places_refresh_ping(p_country text default null)
returns void
language plpgsql
security definer
set search_path = public, vault, extensions
as $$
declare
  v_site text := (select decrypted_secret from vault.decrypted_secrets where name = 'athlonx_site_url');
  v_secret text := (select decrypted_secret from vault.decrypted_secrets where name = 'google_sync_secret');
  v_country record;
begin
  if v_site is null or v_secret is null then return; end if;
  for v_country in select country_code from public.holiday_countries loop
    if p_country is null or upper(p_country) = v_country.country_code then
      perform net.http_post(
        url := rtrim(v_site, '/') || '/api/places/refresh',
        body := jsonb_build_object('country', v_country.country_code),
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-athlonx-sync', v_secret),
        timeout_milliseconds := 120000
      );
    end if;
  end loop;
exception when others then
  return;
end;
$$;
revoke all on function public.places_refresh_ping(text) from public, anon, authenticated;
grant execute on function public.places_refresh_ping(text) to service_role;
