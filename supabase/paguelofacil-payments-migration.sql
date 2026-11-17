-- AthlonX: intenciones de pago, transacciones y suscripciones de PagueloFacil.
-- Esta migración solo prepara la base de datos. No ejecuta cobros.
-- Idempotente.

create table if not exists public.payment_intents (
  id uuid primary key default gen_random_uuid(),
  public_reference text not null unique,
  account_type text not null check (account_type in ('persona', 'equipo', 'organizacion')),
  account_id uuid not null,
  plan_code text not null references public.plans(code),
  billing_period text not null default 'mensual' check (billing_period = 'mensual'),
  currency text not null default 'USD' check (currency = 'USD'),
  amount numeric(10,2) not null check (amount >= 1),
  original_amount numeric(10,2) not null check (original_amount >= amount),
  discount_amount numeric(10,2) not null default 0 check (discount_amount >= 0),
  promo_code text,
  auto_renew boolean not null default false,
  status text not null default 'PENDING' check (status in ('PENDING', 'PAID', 'FAILED', 'EXPIRED')),
  link_code text unique,
  checkout_url text,
  cod_oper text unique,
  related_tx text,
  raw_webhook_payload jsonb,
  raw_return_params jsonb,
  failure_reason text,
  expires_at timestamptz not null default (now() + interval '1 hour'),
  paid_at timestamptz,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  payment_intent_id uuid not null unique references public.payment_intents(id) on delete restrict,
  account_type text not null check (account_type in ('persona', 'equipo', 'organizacion')),
  account_id uuid not null,
  plan_code text not null references public.plans(code),
  status text not null default 'active' check (status in ('active', 'canceled', 'expired')),
  billing_period text not null default 'mensual' check (billing_period = 'mensual'),
  auto_renew boolean not null default false,
  provider_customer_ref text,
  provider_token_ref text,
  current_period_start timestamptz not null,
  current_period_end timestamptz not null,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payment_intents_account_idx
  on public.payment_intents (account_type, account_id, created_at desc);
create index if not exists payment_intents_status_idx
  on public.payment_intents (status, expires_at);
create index if not exists payment_intents_cod_oper_idx
  on public.payment_intents (cod_oper)
  where cod_oper is not null;
create index if not exists subscriptions_account_idx
  on public.subscriptions (account_type, account_id, status);

alter table public.payment_intents enable row level security;
alter table public.subscriptions enable row level security;

-- Las rutas usan funciones security definer; el navegador no escribe estas tablas.
revoke all on public.payment_intents from public, anon, authenticated;
revoke all on public.subscriptions from public, anon, authenticated;

create or replace function public.platform_prepare_payment_intent(
  p_account_type text,
  p_account_id uuid,
  p_plan_code text,
  p_promo_code text default null,
  p_auto_renew boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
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
$$;

create or replace function public.platform_mark_payment_link(
  p_intent_id uuid,
  p_link_code text,
  p_checkout_url text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.payment_intents
  set link_code = p_link_code, checkout_url = p_checkout_url, updated_at = now()
  where id = p_intent_id and status = 'PENDING';
  if not found then raise exception 'La intención de pago no está pendiente.'; end if;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.platform_fail_payment_intent(p_intent_id uuid, p_reason text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.payment_intents
  set status = 'FAILED', failure_reason = left(coalesce(p_reason, 'No se pudo crear el checkout.'), 500), updated_at = now()
  where id = p_intent_id and status = 'PENDING';
$$;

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
  set raw_webhook_payload = p_payload,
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

create or replace function public.platform_payment_intent_status(p_reference text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_intent public.payment_intents%rowtype;
begin
  select * into v_intent from public.payment_intents where public_reference = upper(trim(p_reference));
  if not found or not public.platform_can_manage_account(v_intent.account_type, v_intent.account_id) then
    raise exception 'Orden de pago no encontrada.';
  end if;
  if v_intent.status = 'PENDING' and v_intent.expires_at <= now() then
    update public.payment_intents set status = 'EXPIRED', updated_at = now() where id = v_intent.id and status = 'PENDING';
    v_intent.status := 'EXPIRED';
  end if;
  return jsonb_build_object(
    'reference', v_intent.public_reference,
    'status', v_intent.status,
    'checkout_url', v_intent.checkout_url,
    'paid_at', v_intent.paid_at,
    'failure_reason', v_intent.failure_reason
  );
end;
$$;

revoke all on function public.platform_prepare_payment_intent(text, uuid, text, text, boolean) from public, anon;
revoke all on function public.platform_mark_payment_link(uuid, text, text) from public, anon, authenticated;
revoke all on function public.platform_fail_payment_intent(uuid, text) from public, anon, authenticated;
revoke all on function public.platform_process_paguelofacil_webhook(jsonb) from public, anon, authenticated;
revoke all on function public.platform_payment_intent_status(text) from public, anon;
grant execute on function public.platform_prepare_payment_intent(text, uuid, text, text, boolean) to authenticated;
grant execute on function public.platform_payment_intent_status(text) to authenticated;
