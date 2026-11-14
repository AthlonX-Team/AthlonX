-- Ficha técnica y tests de estadísticas.
-- Tests generales: los mantiene la plataforma (team_id null) y todos los equipos los leen.
-- Tests propios: los crean, editan y eliminan entrenador, owner y staff de cada equipo.
-- Directivos y cuenta de equipo ven los resultados; el atleta solo ve los suyos.
-- Idempotente: se puede ejecutar más de una vez.

-- Sexo para las escalas de referencia (la fecha de nacimiento ya existe en players).
alter table public.players
  add column if not exists gender text;
alter table public.players drop constraint if exists players_gender_check;
alter table public.players add constraint players_gender_check
  check (gender is null or gender in ('masculino', 'femenino'));

-- Funciones de permiso. Reutilizan team_user_memberships como el resto de módulos.
create or replace function public.is_team_member(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1 from public.team_user_memberships m
    where m.team_id = p_team and m.user_id = auth.uid() and m.status = 'active'
  );
$$;
revoke all on function public.is_team_member(uuid) from public, anon;
grant execute on function public.is_team_member(uuid) to authenticated;

-- Ve datos de rendimiento: todos menos el atleta sin cargo de staff.
create or replace function public.is_team_viewer(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1 from public.team_user_memberships m
    where m.team_id = p_team and m.user_id = auth.uid() and m.status = 'active'
      and (m.role <> 'atleta' or m.staff_position_code is not null)
  );
$$;
revoke all on function public.is_team_viewer(uuid) from public, anon;
grant execute on function public.is_team_viewer(uuid) to authenticated;

-- Catálogo de tests: generales de la plataforma y propios de cada equipo.
create table if not exists public.stat_tests (
  id uuid primary key default gen_random_uuid(),
  slug text,
  team_id uuid references public.teams(id) on delete cascade,
  nombre text not null check (length(trim(nombre)) > 0),
  atributo text not null check (atributo in ('fuerza', 'velocidad', 'potencia', 'resistencia', 'agilidad')),
  unidad text not null,
  mejor_si text not null check (mejor_si in ('mayor', 'menor')),
  deporte text not null default 'general',
  protocolo text,
  fuente text,
  referencia jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists stat_tests_general_slug on public.stat_tests(slug) where team_id is null;
alter table public.stat_tests enable row level security;

drop policy if exists stat_tests_read on public.stat_tests;
create policy stat_tests_read on public.stat_tests
  for select to authenticated using (team_id is null or public.is_team_member(team_id));

drop policy if exists stat_tests_write on public.stat_tests;
create policy stat_tests_write on public.stat_tests
  for all to authenticated
  using (team_id is not null and public.is_team_staff(team_id))
  with check (team_id is not null and public.is_team_staff(team_id));

-- Tests generales acordados para la ficha. Se insertan solo si no existen.
insert into public.stat_tests (slug, team_id, nombre, atributo, unidad, mejor_si, deporte, protocolo)
select v.slug, null, v.nombre, v.atributo, v.unidad, v.mejor_si, 'general', v.protocolo
from (values
  ('fuerza-1rm-sentadilla', 'Fuerza: 1RM sentadilla', 'fuerza', 'kg/peso', 'mayor', 'Máximo peso levantado en una repetición, dividido entre el peso corporal.'),
  ('velocidad-sprint-20m', 'Velocidad: sprint 20 m', 'velocidad', 's', 'menor', 'Sprint de 20 metros desde parado, con cronómetro.'),
  ('potencia-salto-horizontal', 'Potencia: salto horizontal de pie', 'potencia', 'cm', 'mayor', 'Salto de pie con ambos pies; se mide desde la línea hasta el talón más cercano.'),
  ('resistencia-beep-20m', 'Resistencia: Beep 20 m', 'resistencia', 'nivel', 'mayor', 'Test de Léger de 20 metros; se registra el último nivel completado.'),
  ('agilidad-t-test', 'Agilidad: T-test', 'agilidad', 's', 'menor', 'Recorrido en T con cambios de dirección; se registra el tiempo total.')
) as v(slug, nombre, atributo, unidad, mejor_si, protocolo)
where not exists (select 1 from public.stat_tests t where t.slug = v.slug and t.team_id is null);

-- Mediciones físicas del jugador (estatura, peso, envergadura) con fecha.
create table if not exists public.player_measurements (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  medido_en date not null,
  estatura_cm numeric(5, 1) check (estatura_cm is null or estatura_cm between 50 and 250),
  peso_kg numeric(5, 1) check (peso_kg is null or peso_kg between 10 and 300),
  envergadura_cm numeric(5, 1) check (envergadura_cm is null or envergadura_cm between 50 and 300),
  medido_por uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.player_measurements enable row level security;

-- Resultados de cada test por jugador.
create table if not exists public.stat_test_results (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  test_id uuid not null references public.stat_tests(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  valor numeric(10, 3) not null,
  fecha date not null,
  medido_por uuid references auth.users(id) on delete set null,
  notas text,
  created_at timestamptz not null default now()
);
alter table public.stat_test_results enable row level security;

-- Mediciones y resultados: ven entrenador, owner, staff y directivo; el atleta solo los suyos.
drop policy if exists player_measurements_read on public.player_measurements;
create policy player_measurements_read on public.player_measurements
  for select to authenticated using (
    public.is_team_viewer(team_id)
    or exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  );

drop policy if exists player_measurements_write on public.player_measurements;
create policy player_measurements_write on public.player_measurements
  for all to authenticated
  using (public.is_team_staff(team_id))
  with check (public.is_team_staff(team_id));

drop policy if exists stat_test_results_read on public.stat_test_results;
create policy stat_test_results_read on public.stat_test_results
  for select to authenticated using (
    public.is_team_viewer(team_id)
    or exists (select 1 from public.players p where p.id = player_id and p.user_id = auth.uid())
  );

drop policy if exists stat_test_results_write on public.stat_test_results;
create policy stat_test_results_write on public.stat_test_results
  for all to authenticated
  using (public.is_team_staff(team_id))
  with check (public.is_team_staff(team_id));

grant select, insert, update, delete on public.stat_tests, public.player_measurements, public.stat_test_results to authenticated;
