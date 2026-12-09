-- Plan Pro de organización (asociaciones): precio de US$ 10 al mes (antes US$ 1; Jose, 2026-12-09).
-- Las cuentas que ya tienen el plan lo conservan hasta su fecha de vencimiento: el precio nuevo se cobra
-- desde la próxima compra o renovación. Los cobros ya hechos no cambian. Idempotente.
update public.plans set monthly_price = 10, price_pending = false where code = 'org_pro';
