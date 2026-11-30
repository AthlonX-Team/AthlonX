-- Pago manual desde el panel admin (Edwin, 2026-11-30). PagueloFacil cobra con "Pagos Recurrentes" desde su panel,
-- sin API ni webhook, así que AthlonX no se entera del pago: quien tenga el permiso "ingresos" lo registra aquí.
-- Se reutiliza platform_process_paguelofacil_webhook para que las fechas (mismo día del mes, día de gracia),
-- la renovación y el correo "pago_aprobado" sean idénticos a un pago automático.
-- La referencia de PagueloFacil es única: registrar dos veces el mismo pago no suma otro mes.
-- Depende de: payment_intents, plans, account_plans, platform_has, platform_process_paguelofacil_webhook,
-- profiles/teams/organizations.athlonx_code. Idempotente.

-- Busca la cuenta por su código AthlonX (AX-PER-…, AX-EQP-…, AX-ORG-…) y muestra sus planes de pago.
create or replace function public.platform_admin_find_account(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_type text;
  v_id uuid;
  v_name text;
begin
  if not public.platform_has('ingresos') then raise exception 'No tienes permiso para registrar pagos.'; end if;
  select 'persona', id, full_name into v_type, v_id, v_name from public.profiles where upper(athlonx_code) = v_code;
  if v_id is null then select 'equipo', id, name into v_type, v_id, v_name from public.teams where upper(athlonx_code) = v_code and temporary_tournament_id is null; end if;
  if v_id is null then select 'organizacion', id, name into v_type, v_id, v_name from public.organizations where upper(athlonx_code) = v_code; end if;
  if v_id is null then raise exception 'No hay ninguna cuenta con el código %.', v_code; end if;
  return jsonb_build_object(
    'account_type', v_type, 'account_id', v_id, 'name', v_name, 'code', v_code,
    'plans', coalesce((
      select jsonb_agg(jsonb_build_object('code', p.code, 'name', p.name, 'price', p.monthly_price, 'active', p.is_active,
        'ends_at', ap.ends_at) order by p.monthly_price)
      from public.plans p
      left join public.account_plans ap on ap.account_type = v_type and ap.account_id = v_id and ap.plan_code = p.code
      where p.account_type = v_type and p.kind = 'individual' and p.monthly_price > 0
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.platform_admin_register_payment(p_code text, p_plan text, p_amount numeric, p_reference text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_account jsonb;
  v_ref text := upper(trim(coalesce(p_reference, '')));
  v_public text;
  v_result jsonb;
begin
  if not public.platform_has('ingresos') then raise exception 'No tienes permiso para registrar pagos.'; end if;
  v_account := public.platform_admin_find_account(p_code);
  if not exists (select 1 from jsonb_array_elements(v_account->'plans') x where x->>'code' = p_plan) then
    raise exception 'Ese plan no corresponde a esta cuenta.';
  end if;
  if p_amount is null or p_amount < 1 then raise exception 'Escribe el monto cobrado.'; end if;
  if char_length(v_ref) < 3 then raise exception 'Escribe la referencia del cobro en PagueloFacil.'; end if;
  if exists (select 1 from public.payment_intents where cod_oper = 'MANUAL-' || v_ref) then
    raise exception 'Ese pago (referencia %) ya está registrado.', v_ref;
  end if;

  v_public := 'AX-MAN-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into public.payment_intents (public_reference, account_type, account_id, plan_code, amount, original_amount, status, created_by, expires_at)
  values (v_public, v_account->>'account_type', (v_account->>'account_id')::uuid, p_plan, round(p_amount, 2), round(p_amount, 2), 'PENDING', auth.uid(), now() + interval '1 hour');

  v_result := public.platform_process_paguelofacil_webhook(jsonb_build_object(
    'description', 'Ref:' || v_public, 'status', '1', 'operationType', 'RECURRENT',
    'totalPay', round(p_amount, 2)::text, 'codOper', 'MANUAL-' || v_ref,
    'messageSys', 'Pago registrado a mano desde el panel admin', 'date', now()::text));
  if coalesce(v_result->>'status', '') <> 'PAID' then raise exception 'No se pudo activar el plan (%).', v_result; end if;

  return jsonb_build_object('reference', v_public, 'name', v_account->>'name',
    'ends_at', (select ends_at from public.account_plans where account_type = v_account->>'account_type'
                and account_id = (v_account->>'account_id')::uuid and plan_code = p_plan));
end;
$$;

-- Últimos pagos registrados a mano (para revisar lo que se hizo).
create or replace function public.platform_admin_manual_payments()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.platform_has('ingresos') then raise exception 'No tienes permiso para ver los pagos.'; end if;
  return coalesce((select jsonb_agg(row_to_json(x) order by x.paid_at desc) from (
    select i.paid_at, i.amount, i.plan_code, replace(i.cod_oper, 'MANUAL-', '') as reference, i.account_type,
      coalesce(pr.full_name, t.name, o.name) as name
    from public.payment_intents i
    left join public.profiles pr on i.account_type = 'persona' and pr.id = i.account_id
    left join public.teams t on i.account_type = 'equipo' and t.id = i.account_id
    left join public.organizations o on i.account_type = 'organizacion' and o.id = i.account_id
    where i.cod_oper like 'MANUAL-%' and i.status = 'PAID'
    order by i.paid_at desc limit 20) x), '[]'::jsonb);
end;
$$;

revoke all on function public.platform_admin_find_account(text) from public, anon;
revoke all on function public.platform_admin_register_payment(text, text, numeric, text) from public, anon;
revoke all on function public.platform_admin_manual_payments() from public, anon;
grant execute on function public.platform_admin_find_account(text) to authenticated;
grant execute on function public.platform_admin_register_payment(text, text, numeric, text) to authenticated;
grant execute on function public.platform_admin_manual_payments() to authenticated;
