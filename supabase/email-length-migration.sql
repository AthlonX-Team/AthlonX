-- AthlonX: largo máximo de los correos guardados en tablas propias (254 caracteres, estándar RFC 5321).
-- Antes de aplicarla se comprobó que ningún correo guardado pasa de 28 caracteres.
-- auth.users lo administra Supabase Auth y no se toca. Idempotente.
do $$
declare
  c record;
begin
  for c in
    select * from (values
      ('google_calendar_connections', 'google_email'),
      ('organizations', 'institutional_email'),
      ('organizations', 'contact_email'),
      ('pending_profiles', 'email'),
      ('players', 'contact_email'),
      ('teams', 'contact_email')
    ) as t(tbl, col)
  loop
    if not exists (select 1 from pg_constraint where conname = c.tbl || '_' || c.col || '_length') then
      execute format('alter table public.%I add constraint %I check (char_length(%I) <= 254)', c.tbl, c.tbl || '_' || c.col || '_length', c.col);
    end if;
  end loop;
end;
$$;
