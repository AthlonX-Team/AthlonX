-- Feriados de Panamá desde el calendario público de Google ("es.pa#holiday@group.v.calendar.google.com", en español).
-- Una tarea diaria los trae (este año y el siguiente) a esta tabla; el calendario de AthlonX los lee de aquí.
-- Si la tabla está vacía o Google no responde, el calendario usa los feriados calculados en el código.
-- La clave de API de Google va en el Vault como 'google_api_key'. Idempotente.

create table if not exists public.public_holidays (
  holiday_date date not null,
  name text not null,
  kind text,
  updated_at timestamptz not null default now(),
  primary key (holiday_date, name)
);

alter table public.public_holidays enable row level security;
drop policy if exists public_holidays_read on public.public_holidays;
create policy public_holidays_read on public.public_holidays for select to anon, authenticated using (true);
grant select on public.public_holidays to anon, authenticated;
grant select, insert, update, delete on public.public_holidays to service_role;

-- La configuración del servidor incluye la clave de API (solo para la clave de servicio).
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
    'api_key', (select decrypted_secret from vault.decrypted_secrets where name = 'google_api_key')
  );
$$;
revoke all on function public.google_sync_config() from public, anon, authenticated;
grant execute on function public.google_sync_config() to service_role;

-- Todos los días a las 4:23 a. m. (hora UTC): actualiza los feriados.
select cron.unschedule(jobid) from cron.job where jobname = 'panama-holidays-refresh';
select cron.schedule('panama-holidays-refresh', '23 4 * * *', $$ select public.google_sync_ping('/api/holidays/refresh') $$);
