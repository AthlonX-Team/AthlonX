-- Feriados por país, desde los calendarios públicos de Google (uno por país, en español).
-- Cada cuenta ve los feriados de su país: persona (profiles.country), equipo (teams.country), organización (organizations.country).
-- La tarea diaria solo trae los países que alguien usa. Sin país reconocido, no se muestran feriados.
-- Depende de public-holidays-migration.sql. Idempotente.

-- Países con calendario de feriados. calendar_id: '<idioma>.<código ISO>#holiday@group.v.calendar.google.com'.
create table if not exists public.holiday_countries (
  country_code text primary key,
  name text not null,
  aliases text[] not null default '{}',
  calendar_id text not null
);
alter table public.holiday_countries enable row level security;
drop policy if exists holiday_countries_read on public.holiday_countries;
create policy holiday_countries_read on public.holiday_countries for select to anon, authenticated using (true);
grant select on public.holiday_countries to anon, authenticated;
grant select, insert, update, delete on public.holiday_countries to service_role;

insert into public.holiday_countries (country_code, name, aliases, calendar_id)
select code, name, aliases, 'es.' || lower(code) || '#holiday@group.v.calendar.google.com'
from (values
  ('PA', 'Panamá', array['panama']),
  ('CR', 'Costa Rica', array['costa rica']),
  ('CO', 'Colombia', array['colombia']),
  ('MX', 'México', array['mexico']),
  ('VE', 'Venezuela', array['venezuela']),
  ('EC', 'Ecuador', array['ecuador']),
  ('PE', 'Perú', array['peru']),
  ('CL', 'Chile', array['chile']),
  ('AR', 'Argentina', array['argentina']),
  ('UY', 'Uruguay', array['uruguay']),
  ('PY', 'Paraguay', array['paraguay']),
  ('BO', 'Bolivia', array['bolivia']),
  ('GT', 'Guatemala', array['guatemala']),
  ('HN', 'Honduras', array['honduras']),
  ('SV', 'El Salvador', array['el salvador', 'salvador']),
  ('NI', 'Nicaragua', array['nicaragua']),
  ('DO', 'República Dominicana', array['republica dominicana', 'rep. dominicana', 'dominicana']),
  ('PR', 'Puerto Rico', array['puerto rico']),
  ('CU', 'Cuba', array['cuba']),
  ('BR', 'Brasil', array['brasil', 'brazil']),
  ('ES', 'España', array['espana', 'spain']),
  ('US', 'Estados Unidos', array['estados unidos', 'eeuu', 'ee. uu.', 'usa', 'united states']),
  ('CA', 'Canadá', array['canada'])
) as seed(code, name, aliases)
on conflict (country_code) do update set name = excluded.name, aliases = excluded.aliases;

-- Nombre de país (como lo guarda el perfil) → código ISO. 'Panamá' y 'Panama' dan 'PA'.
create or replace function public.holiday_country_code(p_country text)
returns text
language sql
stable
set search_path = public
as $$
  select c.country_code
  from public.holiday_countries c
  where nullif(trim(p_country), '') is not null
    and (
      upper(trim(p_country)) = c.country_code
      or lower(translate(trim(p_country), 'ÁÉÍÓÚÜÑáéíóúüñ', 'AEIOUUNaeiouun')) = any (c.aliases)
    )
  limit 1;
$$;
grant execute on function public.holiday_country_code(text) to anon, authenticated, service_role;

-- Los feriados ya guardados son de Panamá: se marcan con su país.
alter table public.public_holidays add column if not exists country_code text not null default 'PA';
alter table public.public_holidays alter column country_code drop default;
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conrelid = 'public.public_holidays'::regclass and contype = 'p'
      and array_length(conkey, 1) = 2
  ) then
    alter table public.public_holidays drop constraint public_holidays_pkey;
    alter table public.public_holidays add constraint public_holidays_pkey primary key (country_code, holiday_date, name);
  end if;
end $$;

-- Países que alguien usa (persona, equipo u organización), con su calendario. Solo para la tarea diaria.
create or replace function public.holiday_countries_in_use()
returns table (country_code text, calendar_id text)
language sql
stable
security definer
set search_path = public
as $$
  select c.country_code, c.calendar_id
  from public.holiday_countries c
  where c.country_code in (
    select public.holiday_country_code(country) from public.profiles
    union select public.holiday_country_code(country) from public.teams
    union select public.holiday_country_code(country) from public.organizations
  );
$$;
revoke all on function public.holiday_countries_in_use() from public, anon, authenticated;
grant execute on function public.holiday_countries_in_use() to service_role;

-- Feriados del país de la cuenta que se está viendo en el calendario (equipo, organización o la persona).
create or replace function public.calendar_holidays(p_from date, p_to date, p_team uuid default null, p_org uuid default null)
returns table (holiday_date date, name text)
language sql
stable
security definer
set search_path = public
as $$
  with account_country as (
    select public.holiday_country_code(
      case
        when p_team is not null then (select t.country from public.teams t where t.id = p_team)
        when p_org is not null then (select o.country from public.organizations o where o.id = p_org)
        else (select p.country from public.profiles p where p.id = auth.uid())
      end
    ) as code
  )
  select h.holiday_date, h.name
  from public.public_holidays h, account_country a
  where h.country_code = a.code
    and h.holiday_date >= p_from
    and h.holiday_date < p_to
  order by h.holiday_date;
$$;
revoke all on function public.calendar_holidays(date, date, uuid, uuid) from public, anon;
grant execute on function public.calendar_holidays(date, date, uuid, uuid) to authenticated;

-- La tarea diaria ahora trae todos los países en uso (mismo horario, nombre nuevo).
select cron.unschedule(jobid) from cron.job where jobname in ('panama-holidays-refresh', 'holidays-refresh');
select cron.schedule('holidays-refresh', '23 4 * * *', $$ select public.google_sync_ping('/api/holidays/refresh') $$);
