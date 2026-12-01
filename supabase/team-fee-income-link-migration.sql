-- Enlazar cada ingreso de cuota con su cuota, para que no queden ingresos de cuotas que ya no están pagadas.
-- Antes, marcar una cuota como "Pagado" creaba un ingreso en Finanzas sin ningún enlace con la cuota. Si luego se
-- marcaba "Exento" o "Pendiente" (por ejemplo, por equivocación), el ingreso se quedaba y el dinero seguía contando.
-- Tampoco había nada que impidiera dos ingresos para la misma cuota (en KFC Clan había dos de diciembre).
-- Esta migración:
--   * guarda en el ingreso a qué jugador y mes corresponde (fee_user_id, fee_month);
--   * permite un solo ingreso por cuota;
--   * borra ese ingreso cuando la cuota deja de estar pagada (o se elimina);
--   * no deja cambiar una cuota que se pagó por Yappy, porque ese dinero ya entró;
--   * hace que el pago por Yappy deje su ingreso enlazado.
-- No borra ningún ingreso que ya exista: los 3 ingresos de KFC Clan sobrantes se limpian aparte, con confirmación.
-- Depende de: team_finance_movements, team_fee_payments, team_yappy_orders, team_yappy_complete_order(text, text).
-- Idempotente: se puede ejecutar varias veces.

alter table public.team_finance_movements add column if not exists fee_user_id uuid references auth.users(id) on delete set null;
alter table public.team_finance_movements add column if not exists fee_month date;

-- Un solo ingreso por cuota (jugador y mes).
create unique index if not exists team_finance_movements_fee_idx
  on public.team_finance_movements (team_id, fee_user_id, fee_month)
  where fee_user_id is not null;

-- Los ingresos que ya vinieron de Yappy se enlazan con el número de orden que llevan en el concepto.
update public.team_finance_movements m
set fee_user_id = o.user_id, fee_month = o.month
from public.team_yappy_orders o
where o.status = 'pagado'
  and m.team_id = o.team_id
  and m.kind = 'ingreso'
  and m.category = 'Cuotas'
  and m.fee_user_id is null
  and position(('(Yappy · ' || o.order_id || ')') in m.concept) > 0;

-- Cuando una cuota deja de estar pagada, se quita su ingreso.
create or replace function public.remove_fee_income_when_unpaid()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_team uuid;
  v_user uuid;
  v_month date;
begin
  if tg_op = 'DELETE' then
    v_team := old.team_id; v_user := old.user_id; v_month := old.month;
  else
    v_team := new.team_id; v_user := new.user_id; v_month := new.month;
  end if;

  -- Lo cobrado por Yappy ya entró a la cuenta: no se deshace desde aquí.
  if exists (
    select 1 from public.team_yappy_orders o
    where o.team_id = v_team and o.user_id = v_user and o.month = v_month and o.status = 'pagado'
  ) then
    raise exception 'Esta cuota se pagó con Yappy: el dinero ya entró y no se puede cambiar.';
  end if;

  delete from public.team_finance_movements
  where team_id = v_team and fee_user_id = v_user and fee_month = v_month;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function public.remove_fee_income_when_unpaid() from public, anon, authenticated;

drop trigger if exists on_fee_payment_unpaid on public.team_fee_payments;
create trigger on_fee_payment_unpaid
  after update of status on public.team_fee_payments
  for each row when (old.status = 'pagado' and new.status <> 'pagado')
  execute function public.remove_fee_income_when_unpaid();

drop trigger if exists on_fee_payment_deleted on public.team_fee_payments;
create trigger on_fee_payment_deleted
  after delete on public.team_fee_payments
  for each row when (old.status = 'pagado')
  execute function public.remove_fee_income_when_unpaid();

-- El pago por Yappy deja su ingreso enlazado a la cuota (y no duplica uno que ya exista).
create or replace function public.team_yappy_complete_order(p_order text, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.team_yappy_orders%rowtype;
  v_name text;
  v_division uuid;
  v_new text := case p_status when 'E' then 'pagado' when 'R' then 'rechazado' when 'C' then 'cancelado' when 'X' then 'expirado' end;
begin
  if v_new is null then raise exception 'Estado de Yappy desconocido: %', p_status; end if;
  select * into o from public.team_yappy_orders where order_id = p_order for update;
  if not found then return jsonb_build_object('processed', false, 'reason', 'unknown_order'); end if;
  if o.status <> 'pendiente' then return jsonb_build_object('processed', false, 'duplicate', true, 'status', o.status); end if;

  update public.team_yappy_orders set status = v_new, updated_at = now(), paid_at = case when v_new = 'pagado' then now() end where order_id = p_order;
  if v_new <> 'pagado' then return jsonb_build_object('processed', true, 'status', v_new); end if;

  insert into public.team_fee_payments (team_id, user_id, month, status, amount, updated_at)
  values (o.team_id, o.user_id, o.month, 'pagado', o.amount, now())
  on conflict (team_id, user_id, month) do update set status = 'pagado', amount = excluded.amount, updated_at = now();

  select coalesce(nullif(trim(p.full_name), ''), 'Jugador') into v_name from public.profiles p where p.id = o.user_id;
  select m.division_id into v_division from public.team_user_memberships m
  where m.team_id = o.team_id and m.user_id = o.user_id and m.role = 'atleta' order by m.created_at limit 1;
  insert into public.team_finance_movements (team_id, kind, amount, category, concept, division_id, occurred_on, created_by, fee_user_id, fee_month)
  values (o.team_id, 'ingreso', o.amount, 'Cuotas',
          'Cuota de ' || (array['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'])[extract(month from o.month)::int] || ' ' || extract(year from o.month)::int || ' · ' || coalesce(v_name, 'Jugador') || ' (Yappy · ' || o.order_id || ')',
          v_division, (now() at time zone 'America/Panama')::date, o.user_id, o.user_id, o.month)
  on conflict (team_id, fee_user_id, fee_month) where fee_user_id is not null do nothing;

  return jsonb_build_object('processed', true, 'status', 'pagado', 'team_id', o.team_id, 'user_id', o.user_id, 'month', o.month, 'amount', o.amount);
end;
$$;
