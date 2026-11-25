-- Historial de cuotas del jugador: mes por mes desde que entró al equipo (o desde su primer cobro) hasta el mes actual.
-- Cada mes trae estado (pagado, pendiente, exento o sin cobro), monto, fecha y forma de pago (Yappy o registrado por el equipo).
-- Solo ve sus propios datos (auth.uid()). Depende de team_fee_payments, team_fee_settings, team_user_memberships y team_yappy_orders.
-- Idempotente: se puede volver a ejecutar.

create or replace function public.team_my_fee_history(p_team uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_division uuid;
  v_joined date;
  v_fee numeric;
  v_current date := date_trunc('month', (now() at time zone 'America/Panama'))::date;
  v_start date;
  v_months jsonb;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.'; end if;
  select m.division_id, date_trunc('month', m.created_at)::date into v_division, v_joined
  from public.team_user_memberships m
  where m.team_id = p_team and m.user_id = v_uid and m.status = 'active' and m.role = 'atleta'
  order by m.created_at limit 1;
  if not found then raise exception 'Solo los jugadores del equipo ven su cuota.'; end if;

  v_fee := coalesce((select s.amount from public.team_fee_settings s where s.team_id = p_team and s.division_id = v_division),
                    (select s.amount from public.team_fee_settings s where s.team_id = p_team and s.division_id is null), 0);
  v_start := least(v_joined, coalesce((select min(fp.month) from public.team_fee_payments fp where fp.team_id = p_team and fp.user_id = v_uid), v_joined), v_current);

  select coalesce(jsonb_agg(row_data order by (row_data->>'month') desc), '[]'::jsonb) into v_months
  from (
    select jsonb_build_object(
      'month', to_char(g.month, 'YYYY-MM'),
      'status', coalesce(fp.status, case when g.month = v_current then 'pendiente' else 'sin_cobro' end),
      'amount', case when coalesce(fp.status, '') = 'exento' then 0 else coalesce(fp.amount, case when fp.status is not null or g.month = v_current then v_fee end) end,
      'method', case when fp.status = 'pagado' then case when o.order_id is not null then 'yappy' else 'equipo' end end,
      'reference', o.order_id,
      'paid_at', case when fp.status = 'pagado' then coalesce(o.paid_at, fp.updated_at) end,
      'updated_at', fp.updated_at
    ) as row_data
    from generate_series(v_start, v_current, interval '1 month') as g(month)
    left join public.team_fee_payments fp on fp.team_id = p_team and fp.user_id = v_uid and fp.month = g.month::date
    left join lateral (
      select yo.order_id, yo.paid_at from public.team_yappy_orders yo
      where yo.team_id = p_team and yo.user_id = v_uid and yo.month = g.month::date and yo.status = 'pagado'
      order by yo.paid_at desc nulls last limit 1
    ) o on true
  ) rows;

  return jsonb_build_object(
    'fee', v_fee,
    'current_month', to_char(v_current, 'YYYY-MM'),
    'joined', to_char(v_joined, 'YYYY-MM'),
    'months', v_months
  );
end;
$$;

revoke all on function public.team_my_fee_history(uuid) from public, anon;
grant execute on function public.team_my_fee_history(uuid) to authenticated;
