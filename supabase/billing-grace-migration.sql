-- AthlonX: ajuste de la renovación mensual (plan B) aprobado por Edwin el 2026-11-18.
-- 1. Día de gracia: el plan sigue activo el día de vencimiento y todo el día siguiente; vence al empezar el segundo día.
-- 2. Avisos: 3 días antes, 1 día antes, el día que vence, el día de gracia ("último día"), el día que se desactiva,
--    cada 3 días durante 30 días y uno de cierre.
-- 3. El correo de pago rechazado dice hasta cuándo sigue activo el plan.
-- Depende de: supabase/billing-renewals-migration.sql. Idempotente.

-- Los planes ya guardados ganan el día de gracia (solo la primera vez: se detecta por la definición anterior).
do $$
begin
  if public.platform_billing_end('2026-01-01') = ('2026-01-02'::timestamp at time zone 'America/Panama') then
    update public.account_plans
    set ends_at = ends_at + interval '1 day'
    where ends_at is not null
      and ends_at = public.platform_billing_end(public.platform_billing_due_date(ends_at));
  end if;
end;
$$;

-- ends_at guarda el inicio del segundo día después del vencimiento (hora de Panamá).
create or replace function public.platform_billing_end(p_due date)
returns timestamptz
language sql
stable
as $$
  select ((p_due + 2)::timestamp at time zone 'America/Panama');
$$;

create or replace function public.platform_billing_due_date(p_ends_at timestamptz)
returns date
language sql
stable
as $$
  select ((p_ends_at at time zone 'America/Panama') - interval '1 microsecond')::date - 1;
$$;

alter table public.billing_notices drop constraint if exists billing_notices_kind_check;
alter table public.billing_notices add constraint billing_notices_kind_check check (kind in (
  'vence_pronto', 'vence_manana', 'vence_hoy', 'ultimo_dia', 'vencido', 'pendiente', 'cerrado', 'pago_aprobado', 'pago_rechazado'
));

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
    select case
      when n.days = -3 then 'vence_pronto'
      when n.days = -1 then 'vence_manana'
      when n.days = 0 then 'vence_hoy'
      when n.days = 1 then 'ultimo_dia'
      when n.days = 2 then 'vencido'
      when n.days between 5 and 29 and (n.days - 2) % 3 = 0 then 'pendiente'
      when n.days = 32 then 'cerrado'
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

-- Webhook: el aviso de pago rechazado lleva el vencimiento del plan si sigue activo.
CREATE OR REPLACE FUNCTION public.platform_process_paguelofacil_webhook(p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_intent public.payment_intents%rowtype;
  v_reference text;
  v_status integer := nullif(p_payload->>'status', '')::integer;
  v_operation text := upper(coalesce(p_payload->>'operationType', ''));
  v_total numeric(10,2) := nullif(p_payload->>'totalPay', '')::numeric;
  v_cod_oper text := nullif(p_payload->>'codOper', '');
  v_related_tx text := nullif(p_payload->>'relatedTx', '');
  v_start timestamptz := now();
  v_end timestamptz;
  v_current public.account_plans%rowtype;
  v_today date := (now() at time zone 'America/Panama')::date;
  v_anchor date;
  v_cycles integer;
  v_due date;
  v_renewal boolean := false;
begin
  v_reference := substring(coalesce(p_payload->>'description', '') from 'Ref:([A-Z0-9-]+)');

  select * into v_intent
  from public.payment_intents
  where public_reference = v_reference
     or (v_cod_oper is not null and cod_oper = v_cod_oper)
     or (v_related_tx is not null and (cod_oper = v_related_tx or related_tx = v_related_tx))
  for update;

  if not found then
    return jsonb_build_object('processed', false, 'reason', 'unknown_intent');
  end if;

  if v_intent.status = 'PAID' then
    return jsonb_build_object('processed', false, 'duplicate', true);
  end if;

  update public.payment_intents
  set raw_webhook_payload = jsonb_build_object(
        'codOper', p_payload->>'codOper', 'status', p_payload->>'status', 'operationType', p_payload->>'operationType',
        'totalPay', p_payload->>'totalPay', 'date', p_payload->>'date', 'messageSys', p_payload->>'messageSys'),
      cod_oper = coalesce(v_cod_oper, cod_oper),
      related_tx = coalesce(v_related_tx, related_tx),
      updated_at = now()
  where id = v_intent.id;

  if v_status is distinct from 1 then
    update public.payment_intents
    set status = 'FAILED', failure_reason = left(coalesce(p_payload->>'messageSys', 'Pago rechazado.'), 500), updated_at = now()
    where id = v_intent.id and status = 'PENDING';
    if found then
      -- Si el plan sigue activo, el correo dice hasta cuándo puede renovar.
      insert into public.billing_notices (account_type, account_id, plan_code, kind, payment_intent_id, due_date)
      select v_intent.account_type, v_intent.account_id, v_intent.plan_code, 'pago_rechazado', v_intent.id,
        (select public.platform_billing_due_date(ap.ends_at) from public.account_plans ap
         where ap.account_type = v_intent.account_type and ap.account_id = v_intent.account_id
           and ap.plan_code = v_intent.plan_code and ap.ends_at > now())
      on conflict (payment_intent_id, kind) where payment_intent_id is not null do nothing;
    end if;
    return jsonb_build_object('processed', true, 'status', 'FAILED');
  end if;

  if v_operation not in ('AUTH_CAPTURE', 'CAPTURE', 'RECURRENT') then
    return jsonb_build_object('processed', false, 'reason', 'non_accredited_operation');
  end if;

  if v_total is null or v_total < v_intent.amount then
    update public.payment_intents
    set status = 'FAILED', failure_reason = 'El monto recibido es menor que el monto esperado.', updated_at = now()
    where id = v_intent.id and status = 'PENDING';
    return jsonb_build_object('processed', true, 'status', 'FAILED');
  end if;

  update public.payment_intents
  set status = 'PAID', paid_at = now(), updated_at = now()
  where id = v_intent.id and status = 'PENDING';
  if not found then
    return jsonb_build_object('processed', false, 'duplicate', true);
  end if;

  if v_intent.promo_code is not null then
    update public.promo_codes
    set uses_count = uses_count + 1
    where code = v_intent.promo_code
      and (max_uses is null or uses_count < max_uses);
  end if;

  -- Fechas por calendario: el plan vence el mismo día del mes (o el último día si el mes es más corto)
  -- y sigue activo todo ese día. Si se renueva antes de vencer, el mes nuevo se suma desde el vencimiento.
  select * into v_current from public.account_plans
  where account_type = v_intent.account_type and account_id = v_intent.account_id and plan_code = v_intent.plan_code
  for update;
  if found and v_current.ends_at is not null and v_current.ends_at > now() then
    v_renewal := true;
    if v_current.billing_anchor is not null then
      v_anchor := v_current.billing_anchor;
      v_cycles := v_current.billing_cycles + 1;
    else
      v_anchor := public.platform_billing_due_date(v_current.ends_at);
      v_cycles := 1;
    end if;
  else
    v_anchor := v_today;
    v_cycles := 1;
  end if;
  v_due := (v_anchor + make_interval(months => v_cycles))::date;
  v_end := public.platform_billing_end(v_due);

  insert into public.subscriptions (
    payment_intent_id, account_type, account_id, plan_code, auto_renew,
    current_period_start, current_period_end
  )
  values (
    v_intent.id, v_intent.account_type, v_intent.account_id, v_intent.plan_code, v_intent.auto_renew,
    v_start, v_end
  )
  on conflict (payment_intent_id) do nothing;

  insert into public.account_plans (
    account_type, account_id, plan_code, billing_period, started_at, ends_at, billing_anchor, billing_cycles, renewal_reminders
  )
  values (
    v_intent.account_type, v_intent.account_id, v_intent.plan_code, 'mensual', v_start, v_end, v_anchor, v_cycles, true
  )
  -- Un plan por código: pagar Atleta Pro no reemplaza un Entrenador Pro ya comprado.
  on conflict (account_type, account_id, plan_code) do update set
    plan_code = excluded.plan_code,
    billing_period = excluded.billing_period,
    started_at = case when v_renewal then public.account_plans.started_at else excluded.started_at end,
    ends_at = excluded.ends_at,
    billing_anchor = excluded.billing_anchor,
    billing_cycles = excluded.billing_cycles,
    renewal_reminders = true;

  insert into public.billing_notices (account_type, account_id, plan_code, kind, payment_intent_id, due_date, is_renewal)
  values (v_intent.account_type, v_intent.account_id, v_intent.plan_code, 'pago_aprobado', v_intent.id, v_due, v_renewal)
  on conflict (payment_intent_id, kind) where payment_intent_id is not null do nothing;

  return jsonb_build_object('processed', true, 'status', 'PAID', 'reference', v_intent.public_reference);
end;
$function$;
