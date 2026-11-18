-- AthlonX: menos correos después del vencimiento (pedido por Edwin el 2026-11-18).
-- Se quitan los recordatorios cada 3 días: el aviso de cierre sale al día siguiente de desactivar el plan.
-- Avisos: día -3, -1, 0, +1 (último día), +2 (se desactivó) y +3 (cerramos la renovación).
-- Depende de: supabase/billing-grace-migration.sql. Idempotente.

create or replace function public.platform_billing_daily(p_today date default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := coalesce(p_today, (now() at time zone 'America/Panama')::date);
  v_count integer;
begin
  insert into public.billing_notices (account_type, account_id, plan_code, kind, due_date, scheduled_for)
  select ap.account_type, ap.account_id, ap.plan_code, k.kind, d.due, v_today
  from public.account_plans ap
  join public.plans p on p.code = ap.plan_code and p.monthly_price > 0
  cross join lateral (select public.platform_billing_due_date(ap.ends_at) as due) d
  cross join lateral (select v_today - d.due as days) n
  cross join lateral (
    select case n.days
      when -3 then 'vence_pronto'
      when -1 then 'vence_manana'
      when 0 then 'vence_hoy'
      when 1 then 'ultimo_dia'
      when 2 then 'vencido'
      when 3 then 'cerrado'
    end as kind
  ) k
  where ap.ends_at is not null
    and ap.renewal_reminders
    and k.kind is not null
  on conflict (account_type, account_id, plan_code, kind, scheduled_for) where payment_intent_id is null do nothing;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
