-- AthlonX: seguridad · cupones de un solo uso por cuenta (auditoría del 2026-12-01).
-- Antes: el máximo total sí se bloqueaba, pero no había límite por cuenta, y en los pagos el uso se contaba al
-- aprobarse el pago, así que varios cobros abiertos a la vez podían pasar del máximo.
-- Ahora: promo_redemptions (un canje por código y cuenta, con clave única), los cobros pendientes reservan uso,
-- y el canje gratuito y el pago aprobado registran el uso. Reemplaza las tres funciones con su definición vigente
-- y solo cambia la parte de los códigos. Idempotente.

create table if not exists public.promo_redemptions (
  promo_id uuid not null references public.promo_codes(id) on delete cascade,
  account_type text not null,
  account_id uuid not null,
  payment_intent_id uuid references public.payment_intents(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (promo_id, account_type, account_id)
);
alter table public.promo_redemptions enable row level security;
-- Solo la escriben las funciones de la base (security definer); nadie la lee desde el navegador.
revoke all on public.promo_redemptions from public, anon, authenticated;
grant select, insert, update, delete on public.promo_redemptions to service_role;

CREATE OR REPLACE FUNCTION public.platform_redeem_plan_code(p_account_type text, p_account_id uuid, p_plan_code text, p_promo_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_catalog text := case p_account_type when 'organizacion' then 'organizacion' when 'equipo' then 'equipo' else 'persona' end;
  v_plan public.plans%rowtype;
  v_promo public.promo_codes%rowtype;
  v_code text := upper(trim(coalesce(p_promo_code, '')));
  v_final numeric(10,2);
begin
  if not public.platform_can_manage_account(p_account_type, p_account_id) then
    raise exception 'No puedes cambiar el plan de esta cuenta.';
  end if;
  select * into v_plan from public.plans
  where code = p_plan_code and is_active and kind = 'individual' and account_type = v_catalog;
  if not found or p_plan_code in ('libre', 'org_free', 'team_free') then
    raise exception 'Elige Pro o Élite.';
  end if;
  select * into v_promo from public.promo_codes where code = v_code for update;
  if not found or not v_promo.is_active then raise exception 'El código no es válido.'; end if;
  if v_promo.starts_at > now() or (v_promo.ends_at is not null and v_promo.ends_at <= now()) then raise exception 'El código no está vigente.'; end if;
  if v_promo.max_uses is not null and v_promo.uses_count >= v_promo.max_uses then raise exception 'El código ya no tiene usos disponibles.'; end if;
  if not (p_plan_code = any(v_promo.applies_to_plans)) then raise exception 'El código no aplica a este plan.'; end if;
  if v_plan.price_pending then
    if not (v_promo.discount_type = 'percent' and v_promo.amount = 100) then
      raise exception 'El precio de este plan aún no está definido. Por ahora solo se activa con un código del 100 %%.';
    end if;
    v_final := 0;
  else
    v_final := case when v_promo.discount_type = 'percent'
      then round(v_plan.monthly_price * (1 - v_promo.amount / 100), 2)
      else greatest(0, v_plan.monthly_price - v_promo.amount) end;
  end if;
  if v_final > 0 then
    raise exception 'Con este código el plan queda en US$ %. El pago aún no está disponible.', v_final;
  end if;
  -- Un código se usa una sola vez por cuenta. La clave única lo garantiza aunque se canjee desde dos pestañas a la vez.
  insert into public.promo_redemptions (promo_id, account_type, account_id)
  values (v_promo.id, p_account_type, p_account_id)
  on conflict do nothing;
  if not found then raise exception 'Este código ya se usó en esta cuenta.'; end if;
  insert into public.account_plans (account_type, account_id, plan_code, billing_period, started_at, ends_at)
  values (p_account_type, p_account_id, v_plan.code, 'mensual', now(), now() + interval '1 month')
  on conflict (account_type, account_id, plan_code) do update set
    plan_code = excluded.plan_code, billing_period = excluded.billing_period,
    started_at = excluded.started_at, ends_at = excluded.ends_at;
  update public.promo_codes set uses_count = uses_count + 1 where id = v_promo.id;
  return jsonb_build_object('activated', true, 'plan', v_plan.name, 'ends_at', now() + interval '1 month');
end;
$function$;

CREATE OR REPLACE FUNCTION public.platform_prepare_payment_intent(p_account_type text, p_account_id uuid, p_plan_code text, p_promo_code text DEFAULT NULL::text, p_auto_renew boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_plan public.plans%rowtype;
  v_promo public.promo_codes%rowtype;
  v_code text := upper(trim(coalesce(p_promo_code, '')));
  v_original numeric(10,2);
  v_discount numeric(10,2) := 0;
  v_amount numeric(10,2);
  v_id uuid := gen_random_uuid();
  v_reference text := 'ORD-' || upper(replace(substr(v_id::text, 1, 8), '-', ''));
begin
  if not public.platform_can_manage_account(p_account_type, p_account_id) then
    raise exception 'No puedes cambiar el plan de esta cuenta.';
  end if;

  select * into v_plan
  from public.plans
  where code = p_plan_code
    and is_active
    and account_type = p_account_type
    and kind in ('individual', 'grupo');
  if not found or p_plan_code in ('libre', 'team_free', 'org_free') then
    raise exception 'El plan no está disponible para compra.';
  end if;

  v_original := round(v_plan.monthly_price, 2);
  if v_original < 1 then
    raise exception 'El plan todavía no tiene un precio cobrable.';
  end if;

  if v_code <> '' then
    select * into v_promo from public.promo_codes where code = v_code and is_active for update;
    if not found then raise exception 'El código no es válido.'; end if;
    if v_promo.starts_at > now() or (v_promo.ends_at is not null and v_promo.ends_at <= now()) then
      raise exception 'El código no está vigente.';
    end if;
    if v_promo.max_uses is not null and v_promo.uses_count >= v_promo.max_uses then
      raise exception 'El código ya no tiene usos disponibles.';
    end if;
    if not (p_plan_code = any(v_promo.applies_to_plans)) then
      raise exception 'El código no aplica a este plan.';
    end if;
    if exists (select 1 from public.promo_redemptions x where x.promo_id = v_promo.id and x.account_type = p_account_type and x.account_id = p_account_id) then
      raise exception 'Este código ya se usó en esta cuenta.';
    end if;
    -- Los cobros abiertos con el código en la última hora cuentan como usos reservados. La fila del código está
    -- bloqueada (for update), así que dos cobros a la vez no pueden pasar del máximo.
    if v_promo.max_uses is not null and v_promo.uses_count + (
      select count(*) from public.payment_intents i
      where i.promo_code = v_promo.code and i.status = 'PENDING' and i.created_at > now() - interval '1 hour'
    ) >= v_promo.max_uses then
      raise exception 'El código ya no tiene usos disponibles.';
    end if;
    v_discount := case when v_promo.discount_type = 'percent'
      then round(v_original * v_promo.amount / 100, 2)
      else least(v_original, v_promo.amount) end;
  end if;

  v_amount := round(v_original - v_discount, 2);
  if v_amount < 1 then
    raise exception 'El código deja el plan en US$ 0. Actívalo desde la opción de código promocional.';
  end if;

  insert into public.payment_intents (
    id, public_reference, account_type, account_id, plan_code, amount,
    original_amount, discount_amount, promo_code, auto_renew, created_by
  )
  values (
    v_id, v_reference, p_account_type, p_account_id, p_plan_code, v_amount,
    v_original, v_discount, nullif(v_code, ''), coalesce(p_auto_renew, false), auth.uid()
  );

  return jsonb_build_object(
    'id', v_id,
    'reference', v_reference,
    'plan_code', p_plan_code,
    'amount', v_amount,
    'currency', 'USD'
  );
end;
$function$;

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
    -- El uso queda registrado por cuenta; solo cuenta una vez aunque el mismo pago llegue repetido.
    insert into public.promo_redemptions (promo_id, account_type, account_id, payment_intent_id)
    select c.id, v_intent.account_type, v_intent.account_id, v_intent.id from public.promo_codes c where c.code = v_intent.promo_code
    on conflict do nothing;
    if found then
      update public.promo_codes
      set uses_count = uses_count + 1
      where code = v_intent.promo_code
        and (max_uses is null or uses_count < max_uses);
    end if;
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
$function$;
