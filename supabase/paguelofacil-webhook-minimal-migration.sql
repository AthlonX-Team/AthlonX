-- El webhook guarda solo lo necesario para conciliar el pago. No guarda el payload completo: trae datos del titular
-- y de la tarjeta (nombre, correo, últimos dígitos, banco, cardToken) que AthlonX no debe almacenar. Idempotente.
create or replace function public.platform_process_paguelofacil_webhook(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_intent public.payment_intents%rowtype;
  v_reference text;
  v_status integer := nullif(p_payload->>'status', '')::integer;
  v_operation text := upper(coalesce(p_payload->>'operationType', ''));
  v_total numeric(10,2) := nullif(p_payload->>'totalPay', '')::numeric;
  v_cod_oper text := nullif(p_payload->>'codOper', '');
  v_related_tx text := nullif(p_payload->>'relatedTx', '');
  v_start timestamptz := now();
  v_end timestamptz := now() + interval '1 month';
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
    account_type, account_id, plan_code, billing_period, started_at, ends_at
  )
  values (
    v_intent.account_type, v_intent.account_id, v_intent.plan_code, 'mensual', v_start, v_end
  )
  -- Un plan por código: pagar Atleta Pro no reemplaza un Entrenador Pro ya comprado.
  on conflict (account_type, account_id, plan_code) do update set
    plan_code = excluded.plan_code,
    billing_period = excluded.billing_period,
    started_at = excluded.started_at,
    ends_at = excluded.ends_at;

  return jsonb_build_object('processed', true, 'status', 'PAID', 'reference', v_intent.public_reference);
end;
$$;
