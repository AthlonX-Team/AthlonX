-- Precio de los planes Pro por rol y de equipo: 4.99 al mes. Solo afecta a compras nuevas. Idempotente.
update public.plans set monthly_price = 4.99, price_pending = false
where code in ('atleta_pro', 'entrenador_pro', 'team_pro');
