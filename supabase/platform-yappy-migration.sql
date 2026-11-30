-- Cobro de los planes con el Yappy Comercial de AthlonX (Edwin, 2026-11-30). El dinero entra directo a AthlonX.
-- Sin API de PagueloFacil: Yappy avisa con su IPN, y el pago se aprueba con la misma lógica que un pago automático
-- (platform_process_paguelofacil_webhook): fechas, renovación y correo "pago aprobado".
-- Depende de: payment_intents, platform_process_paguelofacil_webhook, platform_prepare_payment_intent,
-- platform_fail_payment_intent, platform_has. Idempotente.

-- 1) Credenciales del Yappy de AthlonX: una sola fila. El secreto va cifrado (lo cifra el servidor).
create table if not exists public.platform_yappy_account (
  id smallint primary key default 1 check (id = 1),
  merchant_id text not null,
  environment text not null check (environment in ('produccion', 'pruebas')),
  secret_ciphertext text not null,
  secret_hint text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.platform_yappy_account enable row level security;
revoke all on public.platform_yappy_account from public, anon, authenticated;
grant select, insert, update on public.platform_yappy_account to service_role;

-- ¿Puede esta persona configurar y ver el Yappy de AthlonX? Lo mismo que registrar pagos (permiso "ingresos").
create or replace function public.platform_can_manage_yappy()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and public.platform_has('ingresos');
$$;
revoke all on function public.platform_can_manage_yappy() from public, anon;
grant execute on function public.platform_can_manage_yappy() to authenticated;

-- Estado de la configuración (sin el secreto).
create or replace function public.platform_yappy_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.platform_has('ingresos') then raise exception 'No tienes permiso para ver la configuración de Yappy.'; end if;
  return coalesce((select jsonb_build_object('merchant_id', merchant_id, 'environment', environment, 'secret_hint', secret_hint,
    'updated_at', updated_at) from public.platform_yappy_account where id = 1), '{}'::jsonb);
end;
$$;
revoke all on function public.platform_yappy_status() from public, anon;
grant execute on function public.platform_yappy_status() to authenticated;

-- 2) Aprobación de un cobro de Yappy (solo el servidor, con service_role).
-- status de Yappy: E = ejecutado (se aprueba), R = rechazado, C = cancelado (fallido), X = expirado.
create or replace function public.platform_yappy_complete(p_order text, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_intent public.payment_intents%rowtype;
  v_result jsonb;
begin
  select * into v_intent from public.payment_intents where link_code = p_order for update;
  if not found then return jsonb_build_object('processed', false, 'reason', 'unknown_order'); end if;
  if v_intent.status = 'PAID' then return jsonb_build_object('processed', false, 'duplicate', true); end if;

  update public.payment_intents
  set raw_webhook_payload = jsonb_build_object('yappy_status', p_status, 'order', p_order), updated_at = now()
  where id = v_intent.id;

  if p_status = 'E' then
    v_result := public.platform_process_paguelofacil_webhook(jsonb_build_object(
      'description', 'Ref:' || v_intent.public_reference, 'status', '1', 'operationType', 'RECURRENT',
      'totalPay', v_intent.amount::text, 'codOper', 'YAPPY-' || p_order,
      'messageSys', 'Pago con Yappy', 'date', now()::text));
    return jsonb_build_object('processed', true, 'status', coalesce(v_result->>'status', 'PAID'));
  end if;

  if p_status = 'X' then
    update public.payment_intents set status = 'EXPIRED', failure_reason = 'Yappy: la orden expiró.', updated_at = now()
    where id = v_intent.id and status = 'PENDING';
    return jsonb_build_object('processed', true, 'status', 'EXPIRED');
  end if;

  update public.payment_intents set status = 'FAILED', failure_reason = 'Yappy: el pago no se completó.', updated_at = now()
  where id = v_intent.id and status = 'PENDING';
  return jsonb_build_object('processed', true, 'status', 'FAILED');
end;
$$;
revoke all on function public.platform_yappy_complete(text, text) from public, anon, authenticated;
grant execute on function public.platform_yappy_complete(text, text) to service_role;
