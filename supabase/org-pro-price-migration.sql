-- Plan Pro de organización: precio de US$ 4.99 al mes, igual que los demás Pro (Edwin, 2026-12-01).
-- Sigue inactivo: se activa cuando Edwin lo decida. Idempotente.
update public.plans set monthly_price = 4.99, price_pending = false where code = 'org_pro';
