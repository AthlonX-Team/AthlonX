-- AthlonX: vencimiento en el último día del mes (pedido por Edwin el 2026-12-01).
-- Si el día de la compra es el último día de su mes, cada renovación vence el último día del mes que toca
-- (28 feb -> 31 mar -> 30 abr -> 31 may). Los demás días siguen igual, con el mes corto como tope.
-- Reemplaza platform_process_paguelofacil_webhook con la definición vigente y solo cambia el cálculo de v_due.
-- Idempotente.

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
  -- Último día del mes: si el ancla es el último día de su mes, el vencimiento queda en el último día del mes que toca (28 feb -> 31 mar -> 30 abr).
  v_due := case when extract(day from (v_anchor + 1)) = 1
    then (date_trunc('month', v_anchor) + make_interval(months => v_cycles + 1) - interval '1 day')::date
    else (v_anchor + make_interval(months => v_cycles))::date end;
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
$function$
