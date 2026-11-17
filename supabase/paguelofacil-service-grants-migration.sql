-- Permisos del servidor para los cobros: la ruta de crear pago y el webhook llaman estas funciones con la clave de servicio.
-- La migración de pagos les quitó el permiso a todos los roles y no se lo devolvió a service_role. Idempotente.
grant execute on function public.platform_mark_payment_link(uuid, text, text) to service_role;
grant execute on function public.platform_fail_payment_intent(uuid, text) to service_role;
grant execute on function public.platform_process_paguelofacil_webhook(jsonb) to service_role;
