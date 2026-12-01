-- Precios de producción de los planes Pro personales: US$ 4.99 al mes (Edwin, 2026-12-01).
-- Se bajaron a 1.00 y 0.02 para pruebas de cobro con Yappy. Idempotente.
update public.plans set monthly_price = 4.99 where code in ('atleta_pro', 'entrenador_pro');
