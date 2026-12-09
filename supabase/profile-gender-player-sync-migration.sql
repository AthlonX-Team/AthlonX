-- AthlonX: sexo en el perfil y copia a la ficha del jugador (2026-12-08).
-- La rúbrica de los tests (stat_tests.referencia) puntúa según el sexo y la edad, que la ficha lee de players.gender y
-- players.birth_date. Ninguna pantalla los llenaba: ningún jugador tenía puntaje y la gráfica de atributos salía vacía.
-- 1. profiles.gender (masculino o femenino), que cada persona edita en Mi perfil junto a su fecha de nacimiento.
-- 2. El sexo y la fecha de nacimiento del perfil se copian a la ficha del jugador (players), al guardar el perfil y cuando
--    una ficha se vincula a una cuenta. Así el entrenador ve el puntaje sin acceder al perfil privado.
-- 3. Se llenan las fichas que ya existen. Idempotente.

alter table public.profiles add column if not exists gender text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_gender_check') then
    alter table public.profiles add constraint profiles_gender_check check (gender is null or gender in ('masculino', 'femenino'));
  end if;
end;
$$;
grant select (gender) on public.profiles to authenticated;
grant update (gender) on public.profiles to authenticated;

-- Perfil → ficha: lo que la persona escribe en su perfil manda; si lo borra, la ficha conserva lo que tenía.
create or replace function public.sync_player_identity_from_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.players p
  set birth_date = coalesce(new.birth_date, p.birth_date),
      gender = coalesce(new.gender, p.gender)
  where p.user_id = new.id
    and (p.birth_date is distinct from coalesce(new.birth_date, p.birth_date) or p.gender is distinct from coalesce(new.gender, p.gender));
  return null;
end;
$$;
revoke all on function public.sync_player_identity_from_profile() from public, anon, authenticated;

drop trigger if exists sync_player_identity_from_profile on public.profiles;
create trigger sync_player_identity_from_profile
  after insert or update of birth_date, gender on public.profiles
  for each row execute function public.sync_player_identity_from_profile();

-- Ficha que se vincula a una cuenta: completa lo que le falte con el perfil.
create or replace function public.fill_player_identity_from_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_birth date;
  v_gender text;
begin
  if new.user_id is null then return new; end if;
  select pr.birth_date, pr.gender into v_birth, v_gender from public.profiles pr where pr.id = new.user_id;
  new.birth_date := coalesce(v_birth, new.birth_date);
  new.gender := coalesce(v_gender, new.gender);
  return new;
end;
$$;
revoke all on function public.fill_player_identity_from_profile() from public, anon, authenticated;

drop trigger if exists fill_player_identity_from_profile on public.players;
create trigger fill_player_identity_from_profile
  before insert or update of user_id on public.players
  for each row execute function public.fill_player_identity_from_profile();

-- Fichas que ya existen.
update public.players p
set birth_date = coalesce(pr.birth_date, p.birth_date),
    gender = coalesce(pr.gender, p.gender)
from public.profiles pr
where pr.id = p.user_id
  and (p.birth_date is distinct from coalesce(pr.birth_date, p.birth_date) or p.gender is distinct from coalesce(pr.gender, p.gender));
