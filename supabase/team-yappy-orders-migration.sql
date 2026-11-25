-- AthlonX: pago de la mensualidad con el Botón de Pago Yappy (etapa 2).
-- El jugador paga al Yappy Comercial de su equipo. Cuando Yappy avisa que el pago se ejecutó (IPN con firma
-- verificada en el servidor), la cuota del mes queda pagada y entra como ingreso en Finanzas.
-- Depende de: team_yappy_accounts, team_fee_settings, team_fee_payments, team_finance_movements,
-- team_user_memberships, profiles. Idempotente.

create table if not exists public.team_yappy_orders (
  order_id text primary key check (order_id ~ '^[A-Z0-9]{1,15}$'),
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null,
  amount numeric(10,2) not null check (amount > 0),
  environment text not null check (environment in ('produccion', 'pruebas')),
  status text not null default 'pendiente' check (status in ('pendiente', 'pagado', 'rechazado', 'cancelado', 'expirado')),
  transaction_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists team_yappy_orders_user_idx on public.team_yappy_orders (team_id, user_id, created_at desc);

alter table public.team_yappy_orders enable row level security;
revoke all on public.team_yappy_orders from public, anon, authenticated;
grant select, insert, update, delete on public.team_yappy_orders to service_role;
-- El jugador ve sus propias órdenes (para mostrar "pago en proceso"); no las escribe.
grant select on public.team_yappy_orders to authenticated;
drop policy if exists team_yappy_orders_own on public.team_yappy_orders;
create policy team_yappy_orders_own on public.team_yappy_orders for select to authenticated using (user_id = auth.uid());

-- Qué cuota paga el jugador: el mes pendiente más antiguo hasta el actual; si no hay pendientes registrados,
-- el mes actual si no está pagado. Lo llama el servidor como el jugador.
create or replace function public.team_yappy_fee_quote(p_team uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_division uuid;
  v_month date := date_trunc('month', (now() at time zone 'America/Panama'))::date;
  v_pending date;
  v_amount numeric(10,2);
begin
  if v_uid is null then raise exception 'Debes iniciar sesión.'; end if;
  select m.division_id into v_division from public.team_user_memberships m
  where m.team_id = p_team and m.user_id = v_uid and m.status = 'active' and m.role = 'atleta'
  order by m.created_at limit 1;
  if not found then raise exception 'Solo los jugadores del equipo pagan cuota.'; end if;

  select min(fp.month) into v_pending from public.team_fee_payments fp
  where fp.team_id = p_team and fp.user_id = v_uid and fp.status = 'pendiente' and fp.month <= v_month;
  if v_pending is null then
    if exists (select 1 from public.team_fee_payments fp where fp.team_id = p_team and fp.user_id = v_uid and fp.month = v_month and fp.status in ('pagado', 'exento')) then
      return jsonb_build_object('due', false);
    end if;
    v_pending := v_month;
  end if;

  v_amount := coalesce((select s.amount from public.team_fee_settings s where s.team_id = p_team and s.division_id = v_division),
                       (select s.amount from public.team_fee_settings s where s.team_id = p_team and s.division_id is null), 0);
  return jsonb_build_object('due', v_amount > 0, 'month', v_pending, 'amount', v_amount, 'division_id', v_division,
    'connected', exists (select 1 from public.team_yappy_accounts a where a.team_id = p_team),
    'environment', (select a.environment from public.team_yappy_accounts a where a.team_id = p_team));
end;
$$;

revoke all on function public.team_yappy_fee_quote(uuid) from public, anon;
grant execute on function public.team_yappy_fee_quote(uuid) to authenticated;

-- Resultado del aviso de Yappy (E ejecutado, R rechazado, C cancelado, X expirado). Solo el servidor.
-- Si se ejecutó: marca la cuota del mes como pagada y registra el ingreso en Finanzas, una sola vez.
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
  insert into public.team_finance_movements (team_id, kind, amount, category, concept, division_id, occurred_on, created_by)
  values (o.team_id, 'ingreso', o.amount, 'Cuotas',
          'Cuota de ' || (array['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'])[extract(month from o.month)::int] || ' ' || extract(year from o.month)::int || ' · ' || coalesce(v_name, 'Jugador') || ' (Yappy · ' || o.order_id || ')',
          v_division, (now() at time zone 'America/Panama')::date, o.user_id);

  return jsonb_build_object('processed', true, 'status', 'pagado', 'team_id', o.team_id, 'user_id', o.user_id, 'month', o.month, 'amount', o.amount);
end;
$$;

revoke all on function public.team_yappy_complete_order(text, text) from public, anon, authenticated;
grant execute on function public.team_yappy_complete_order(text, text) to service_role;
