-- Ingresos del panel: cada plan activo cuenta por lo que realmente pagó (último cobro PAGADO de la cuenta
-- para ese plan, ya con descuento). Un código promocional de 100 % deja 0. Planes sin cobro pagado cuentan 0.
-- Los planes anuales conservan la conversión a mes del cálculo anterior. Idempotente.
create or replace function public.platform_revenue_summary()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.platform_has('ingresos') then
    raise exception 'No tienes permiso para ver ingresos.';
  end if;
  return jsonb_build_object(
    'ingreso_mensual', coalesce((
      select sum(case when c.billing_period = 'anual' then p.annual_price / 12 else c.paid end)
      from public.platform_plan_paid_amounts() c join public.plans p on p.code = c.plan_code
    ), 0),
    'cuentas_totales', (select count(*) from public.account_plans),
    'por_plan', coalesce((
      select jsonb_agg(jsonb_build_object(
        'code', p.code,
        'name', p.name,
        'cuentas', coalesce(s.cuentas, 0),
        'precio_mensual', p.monthly_price,
        'ingreso_mensual', coalesce(s.ingreso, 0),
        'altas_mes', coalesce(s.altas, 0)
      ) order by p.sort_order)
      from public.plans p
      left join (
        select c.plan_code,
          count(*) as cuentas,
          sum(case when c.billing_period = 'anual' then pl.annual_price / 12 else c.paid end) as ingreso,
          count(*) filter (where c.started_at >= date_trunc('month', now())) as altas
        from public.platform_plan_paid_amounts() c join public.plans pl on pl.code = c.plan_code
        group by c.plan_code
      ) s on s.plan_code = p.code
    ), '[]'::jsonb)
  );
end;
$$;

-- Cada plan activo con lo que se paga por mes (ya con descuento).
create or replace function public.platform_plan_paid_amounts()
returns table (account_type text, account_id uuid, plan_code text, billing_period text, started_at timestamptz, paid numeric)
language sql
stable
security definer
set search_path = public
as $$
  select ap.account_type, ap.account_id, ap.plan_code, ap.billing_period, ap.started_at,
    coalesce((
      select i.amount from public.payment_intents i
      where i.account_type = ap.account_type and i.account_id = ap.account_id and i.plan_code = ap.plan_code
        and i.status = 'PAID'
      order by i.paid_at desc nulls last limit 1
    ), 0)::numeric as paid
  from public.account_plans ap;
$$;
revoke all on function public.platform_plan_paid_amounts() from public, anon, authenticated;
