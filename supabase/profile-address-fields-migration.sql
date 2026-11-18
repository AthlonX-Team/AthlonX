-- Dirección con los mismos datos que pide una tarjeta: país, provincia, ciudad y dirección.
-- Los permisos son por columna: cada campo nuevo necesita su GRANT para que la persona pueda guardarlo. Idempotente.
alter table public.profiles add column if not exists address_country text;
alter table public.profiles add column if not exists address_province text;
alter table public.profiles add column if not exists address_city text;
grant select, update (address, address_country, address_province, address_city) on public.profiles to authenticated;
