-- Dirección de la persona: PagueloFacil la exige para crear el cliente de cobro. Idempotente.
alter table public.profiles add column if not exists address text;
