-- AthlonX: renovación mensual sin cobro automático (plan B).
-- Cada mes el cliente paga un enlace nuevo de PagueloFacil. El plan vence por calendario
-- (mismo día del mes o el último día si el mes es más corto) y sigue activo todo ese día.
-- Avisos por correo: 3 días antes, el día que vence, el día siguiente (el plan ya pasó a Free),
-- cada 3 días durante 30 días y un aviso de cierre. También uno por cada pago aprobado o rechazado.
-- Depende de: account_plans, plans, payment_intents, teams, organizations y platform_can_manage_account.
-- Idempotente.

alter table public.account_plans add column if not exists billing_anchor date;
alter table public.account_plans add column if not exists billing_cycles integer not null default 0;
alter table public.account_plans add column if not exists renewal_reminders boolean not null default true;

create table if not exists public.billing_notices (
  id uuid primary key default gen_random_uuid(),
  account_type text not null check (account_type in ('persona', 'equipo', 'organizacion')),
  account_id uuid not null,
  plan_code text not null references public.plans(code),
  kind text not null check (kind in ('vence_pronto', 'vence_hoy', 'vencido', 'pendiente', 'cerrado', 'pago_aprobado', 'pago_rechazado')),
  due_date date,
  is_renewal boolean not null default false,
  payment_intent_id uuid references public.payment_intents(id) on delete cascade,
  scheduled_for date not null default ((now() at time zone 'America/Panama')::date),
  attempts integer not null default 0,
  sent_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);

create unique index if not exists billing_notices_schedule_uidx
  on public.billing_notices (account_type, account_id, plan_code, kind, scheduled_for)
  where payment_intent_id is null;
create unique index if not exists billing_notices_intent_uidx
  on public.billing_notices (payment_intent_id, kind)
  where payment_intent_id is not null;
create index if not exists billing_notices_pending_idx
  on public.billing_notices (created_at)
  where sent_at is null;

alter table public.billing_notices enable row level security;
revoke all on public.billing_notices from public, anon, authenticated;

-- Día de vencimiento en hora de Panamá. ends_at guarda el inicio del día siguiente.
create or replace function public.platform_billing_due_date(p_ends_at timestamptz)
returns date
language sql
stable
as $$
  select ((p_ends_at at time zone 'America/Panama') - interval '1 microsecond')::date;
$$;

-- El plan sigue activo todo el día de vencimiento: termina al empezar el día siguiente en Panamá.
create or replace function public.platform_billing_end(p_due date)
returns timestamptz
language sql
stable
as $$
  select ((p_due + 1)::timestamp at time zone 'America/Panama');
$$;

-- Los planes con vencimiento anterior a esta migración pasan a terminar al final de su día.
update public.account_plans
set ends_at = public.platform_billing_end((ends_at at time zone 'America/Panama')::date)
where ends_at is not null
  and billing_anchor is null
  and ends_at <> public.platform_billing_end((ends_at at time zone 'America/Panama')::date);

-- Webhook: fechas por calendario, renovación y aviso de cada pago.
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
      insert into public.billing_notices (account_type, account_id, plan_code, kind, payment_intent_id)
      values (v_intent.account_type, v_intent.account_id, v_intent.plan_code, 'pago_rechazado', v_intent.id)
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

-- Tarea diaria: agenda los avisos de renovación del día. Quitar el plan no requiere nada:
-- account_effective_plans ya ignora los planes con ends_at vencido.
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
      when n.days = 0 then 'vence_hoy'
      when n.days = 1 then 'vencido'
      when n.days between 4 and 28 and (n.days - 1) % 3 = 0 then 'pendiente'
      when n.days = 31 then 'cerrado'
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

-- Avisos por enviar, con el correo del dueño de la cuenta. Descarta los recordatorios que ya no aplican
-- (el plan se renovó o se pidió "No renovar") y marca cada aviso devuelto como un intento más.
create or replace function public.platform_billing_take_notices(p_limit integer default 50)
returns table (
  id uuid, kind text, account_type text, account_name text, plan_code text, plan_name text,
  due_date date, is_renewal boolean, amount numeric, reference text, email text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.billing_notices bn
  set sent_at = now(), last_error = 'Ya no aplica'
  where bn.sent_at is null
    and bn.payment_intent_id is null
    and not exists (
      select 1 from public.account_plans ap
      where ap.account_type = bn.account_type and ap.account_id = bn.account_id and ap.plan_code = bn.plan_code
        and ap.renewal_reminders
        and public.platform_billing_due_date(ap.ends_at) = bn.due_date
    );

  return query
  with picked as (
    select bn.id from public.billing_notices bn
    where bn.sent_at is null and bn.attempts < 5
    order by bn.created_at
    limit p_limit
    for update skip locked
  ), bumped as (
    update public.billing_notices bn set attempts = bn.attempts + 1
    from picked where bn.id = picked.id
    returning bn.*
  )
  select b.id, b.kind, b.account_type,
    case b.account_type
      when 'equipo' then (select t.name from public.teams t where t.id = b.account_id)
      when 'organizacion' then (select o.name from public.organizations o where o.id = b.account_id)
    end,
    b.plan_code, p.name, b.due_date, b.is_renewal, pi.amount, pi.public_reference,
    (select u.email::text from auth.users u where u.id = case b.account_type
      when 'persona' then b.account_id
      when 'equipo' then (select t.created_by from public.teams t where t.id = b.account_id)
      when 'organizacion' then (select o.created_by from public.organizations o where o.id = b.account_id)
    end)
  from bumped b
  join public.plans p on p.code = b.plan_code
  left join public.payment_intents pi on pi.id = b.payment_intent_id;
end;
$$;

create or replace function public.platform_billing_mark_notice(p_id uuid, p_error text default null)
returns void
language sql
security definer
set search_path = public
as $$
  update public.billing_notices
  set sent_at = case when p_error is null then now() else sent_at end,
      last_error = left(p_error, 500)
  where id = p_id;
$$;

-- Planes pagados de una cuenta, con su vencimiento y si recibe recordatorios. Para Mi perfil.
create or replace function public.platform_account_renewals(p_account_type text, p_account_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.platform_can_manage_account(p_account_type, p_account_id) then
    raise exception 'No puedes ver los planes de esta cuenta.';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'code', ap.plan_code, 'name', p.name, 'due_date', public.platform_billing_due_date(ap.ends_at),
      'renewal_reminders', ap.renewal_reminders
    ) order by ap.ends_at)
    from public.account_plans ap
    join public.plans p on p.code = ap.plan_code and p.monthly_price > 0
    where ap.account_type = p_account_type and ap.account_id = p_account_id
      and ap.ends_at is not null and ap.ends_at > now()
  ), '[]'::jsonb);
end;
$$;

-- "No renovar": deja de enviar recordatorios. El plan sigue activo hasta su vencimiento.
create or replace function public.platform_set_renewal_reminders(p_account_type text, p_account_id uuid, p_plan_code text, p_enabled boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.platform_can_manage_account(p_account_type, p_account_id) then
    raise exception 'No puedes cambiar los planes de esta cuenta.';
  end if;
  update public.account_plans
  set renewal_reminders = p_enabled
  where account_type = p_account_type and account_id = p_account_id and plan_code = p_plan_code;
  if not found then raise exception 'La cuenta no tiene ese plan.'; end if;
end;
$$;

revoke all on function public.platform_billing_daily(date) from public, anon, authenticated;
revoke all on function public.platform_billing_take_notices(integer) from public, anon, authenticated;
revoke all on function public.platform_billing_mark_notice(uuid, text) from public, anon, authenticated;
grant execute on function public.platform_billing_daily(date) to service_role;
grant execute on function public.platform_billing_take_notices(integer) to service_role;
grant execute on function public.platform_billing_mark_notice(uuid, text) to service_role;
revoke all on function public.platform_account_renewals(text, uuid) from public, anon;
revoke all on function public.platform_set_renewal_reminders(text, uuid, text, boolean) from public, anon;
grant execute on function public.platform_account_renewals(text, uuid) to authenticated;
grant execute on function public.platform_set_renewal_reminders(text, uuid, text, boolean) to authenticated;
