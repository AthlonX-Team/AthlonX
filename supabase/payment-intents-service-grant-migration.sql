-- payment_intents no tenía ningún GRANT, ni siquiera para service_role: el servidor no podía marcar la orden de
-- Yappy (permission denied). Solo el servidor (service_role) escribe aquí; la app usa las funciones security definer.
-- Idempotente.
grant select, insert, update on public.payment_intents to service_role;
