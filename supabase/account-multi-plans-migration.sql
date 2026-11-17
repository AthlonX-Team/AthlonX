-- Varios planes por cuenta: una persona puede tener Atleta Pro y Entrenador Pro a la vez, o solo uno.
-- Cada Pro se compra por rol. Los permisos y límites se calculan sobre todos los planes activos de la cuenta.
-- Si no hay planes activos, se usa el plan Free del tipo de cuenta. Idempotente.

alter table public.account_plans drop constraint if exists account_plans_pkey;
alter table public.account_plans add constraint account_plans_pkey primary key (account_type, account_id, plan_code);

-- Planes efectivos de una cuenta: sus planes activos o, si no tiene ninguno, el Free de su tipo.
create or replace function public.account_effective_plans(p_account_type text, p_account_id uuid)
returns setof public.plans
language sql
stable
security definer
set search_path to 'public'
as $function$
  with active as (
    select p.* from public.account_plans ap
    join public.plans p on p.code = ap.plan_code
    where ap.account_type = p_account_type and ap.account_id = p_account_id
      and (ap.ends_at is null or ap.ends_at > now())
  )
  select * from active
  union all
  select p.* from public.plans p
  where p.code = case p_account_type when 'organizacion' then 'org_free' when 'equipo' then 'team_free' else 'libre' end
    and not exists (select 1 from active);
$function$;

create or replace function public.persona_flag(p_user uuid, p_flag text)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $function$
  select exists (select 1 from public.account_effective_plans('persona', p_user) e
                 where coalesce((e.feature_flags ->> p_flag)::boolean, false));
$function$;

create or replace function public.persona_has_flag(p_flag text)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $function$
  select public.persona_flag(auth.uid(), p_flag);
$function$;

-- Límite combinado: si algún plan no tiene tope (null), no hay tope; si no, el mayor.
create or replace function public.persona_limit(p_user uuid, p_key text)
returns integer
language sql
stable
security definer
set search_path to 'public'
as $function$
  select case when bool_or((e.limits ->> p_key) is null) then null else max((e.limits ->> p_key)::integer) end
  from public.account_effective_plans('persona', p_user) e;
$function$;

create or replace function public.calendar_current_plan()
returns table(code text, personal_limit integer, unlimited boolean)
language sql
stable
security definer
set search_path to 'public'
as $function$
  select
    (select e.code from public.account_effective_plans('persona', auth.uid()) e order by e.sort_order desc limit 1),
    case when bool_or(e.personal_activity_monthly_limit is null) then null else max(e.personal_activity_monthly_limit) end,
    bool_or(e.personal_activity_monthly_limit is null)
  from public.account_effective_plans('persona', auth.uid()) e;
$function$;

create or replace function public.platform_team_plan(p_team uuid)
returns plans
language sql
stable
security definer
set search_path to 'public'
as $function$
  select p.* from public.plans p
  where p.code = coalesce(
    (select ap.plan_code from public.account_plans ap
     join public.plans pp on pp.code = ap.plan_code and pp.account_type = 'equipo'
     where ap.account_type = 'equipo' and ap.account_id = p_team
       and (ap.ends_at is null or ap.ends_at > now())
     order by pp.sort_order desc limit 1),
    'team_free');
$function$;

create or replace function public.platform_org_plan(p_org uuid)
returns plans
language sql
stable
security definer
set search_path to 'public'
as $function$
  select p.* from public.plans p
  where p.code = coalesce(
    (select ap.plan_code from public.account_plans ap
     join public.plans pp on pp.code = ap.plan_code and pp.account_type = 'organizacion'
     where ap.account_type = 'organizacion' and ap.account_id = p_org
       and (ap.ends_at is null or ap.ends_at > now())
     order by pp.sort_order desc limit 1),
    'org_free');
$function$;

create or replace function public.platform_account_plan(p_account_type text, p_account_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public'
as $function$
declare
  v_default text := case p_account_type when 'organizacion' then 'org_free' when 'equipo' then 'team_free' else 'libre' end;
begin
  if not (public.platform_can_manage_account(p_account_type, p_account_id)
          or (p_account_type = 'equipo' and public.calendar_team_role(p_account_id) is not null)) then
    raise exception 'No puedes ver el plan de esta cuenta.';
  end if;
  return (
    with eff as (select * from public.account_effective_plans(p_account_type, p_account_id))
    select jsonb_build_object(
      'code', (select e.code from eff e order by e.sort_order desc limit 1),
      'name', coalesce((select string_agg(e.name, ' + ' order by e.sort_order) from eff e where e.code <> v_default), (select e.name from eff e limit 1)),
      'account_type', (select e.account_type from eff e limit 1),
      'monthly_price', (select sum(e.monthly_price) from eff e),
      'price_pending', (select bool_or(e.price_pending) from eff e),
      'personal_activity_monthly_limit', (select case when bool_or(e.personal_activity_monthly_limit is null) then null else max(e.personal_activity_monthly_limit) end from eff e),
      'limits', (select coalesce(jsonb_object_agg(l.key, l.val), '{}'::jsonb) from (
                   select k.key, case when bool_or(k.value = 'null'::jsonb) then 'null'::jsonb else to_jsonb(max((k.value #>> '{}')::numeric)) end as val
                   from eff e, jsonb_each(e.limits) k group by k.key) l),
      'feature_flags', (select coalesce(jsonb_object_agg(f.key, f.val), '{}'::jsonb) from (
                   select k.key, bool_or(k.value = 'true'::jsonb) as val
                   from eff e, jsonb_each(e.feature_flags) k group by k.key) f),
      'features', (select coalesce(jsonb_agg(x.value), '[]'::jsonb) from eff e, jsonb_array_elements(e.features) x),
      'active_codes', (select coalesce(jsonb_agg(e.code order by e.sort_order), '[]'::jsonb) from eff e where e.code <> v_default),
      'ends_at', (select case when count(*) filter (where ap.ends_at is null) > 0 then null else min(ap.ends_at) end
                  from public.account_plans ap
                  where ap.account_type = p_account_type and ap.account_id = p_account_id and (ap.ends_at is null or ap.ends_at > now())),
      'is_free', (select bool_and(e.code = v_default) from eff e)
    )
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.google_import_event(p_user uuid, p_google_id text, p_title text, p_description text, p_location text, p_starts timestamp with time zone, p_ends timestamp with time zone, p_all_day boolean, p_repeat text, p_repeat_until timestamp with time zone, p_hash text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_account text := coalesce((select u.raw_user_meta_data ->> 'account_type' from auth.users u where u.id = p_user), 'persona');
  v_title text := coalesce(nullif(trim(p_title), ''), 'Evento de Google');
  v_desc text := nullif(trim(coalesce(p_description, '')), '');
  v_loc text := nullif(trim(coalesce(p_location, '')), '');
  v_repeat text := coalesce(p_repeat, 'none');
  v_until timestamptz := case when coalesce(p_repeat, 'none') = 'none' then null else p_repeat_until end;
  v_team uuid;
  v_org uuid;
  v_limit integer;
  v_used integer;
  v_type uuid;
  v_id uuid;
  v_source text;
begin
  if exists (select 1 from public.google_event_links l where l.user_id = p_user and l.google_event_id = p_google_id) then
    return null;
  end if;

  begin
    if v_account = 'equipo' then
      select t.id into v_team from public.teams t where t.created_by = p_user order by t.created_at limit 1;
      if v_team is null then raise exception 'sin equipo'; end if;
      -- El límite de eventos del plan lo aplica el disparador de la tabla (si no cabe, falla y queda ignorado).
      insert into public.team_calendar_events (team_id, created_by, event_type, title, description, location, starts_at, ends_at, all_day,
        repeat_rule, repeat_until, reminder_minutes, audience, audience_user_ids)
      values (v_team, p_user, 'other', v_title, v_desc, v_loc, p_starts, greatest(p_ends, p_starts), coalesce(p_all_day, false),
        v_repeat, v_until, array[240], 'team', '{}')
      returning id into v_id;
      v_source := 'team';
    elsif v_account = 'organizacion' then
      select o.id into v_org from public.organizations o where o.created_by = p_user order by o.created_at limit 1;
      if v_org is null then raise exception 'sin organización'; end if;
      insert into public.organization_calendar_events (organization_id, created_by, event_type, title, description, location, starts_at, ends_at,
        all_day, repeat_rule, repeat_until, reminder_minutes)
      values (v_org, p_user, 'other', v_title, v_desc, v_loc, p_starts, greatest(p_ends, p_starts), coalesce(p_all_day, false),
        v_repeat, v_until, array[240])
      returning id into v_id;
      v_source := 'organization';
    else
      select case when bool_or(e.personal_activity_monthly_limit is null) then null else max(e.personal_activity_monthly_limit) end into v_limit from public.account_effective_plans('persona', p_user) e;
      select count(*) into v_used from public.personal_activities x where x.user_id = p_user and x.created_at >= date_trunc('month', now());
      if v_limit is not null and v_used >= v_limit then raise exception 'límite del plan'; end if;
      select t.id into v_type from public.personal_event_types t where t.user_id = p_user and t.default_key = 'other' limit 1;
      insert into public.personal_activities (user_id, title, description, location, event_type, type_id, starts_at, ends_at, all_day,
        repeat_rule, repeat_until, reminder_minutes)
      values (p_user, v_title, v_desc, v_loc, 'other', v_type, p_starts, greatest(p_ends, p_starts), coalesce(p_all_day, false),
        v_repeat, v_until, array[240])
      returning id into v_id;
      v_source := 'personal';
    end if;
  exception when others then
    insert into public.google_event_links (user_id, google_event_id, kind, pushed_hash) values (p_user, p_google_id, 'ignored', p_hash)
    on conflict (user_id, google_event_id) do nothing;
    return null;
  end;

  insert into public.google_event_links (user_id, source, event_id, google_event_id, kind, pushed_hash)
  values (p_user, v_source, v_id, p_google_id, 'linked', p_hash);
  return v_id;
end;
$function$;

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
  insert into public.account_plans (account_type, account_id, plan_code, billing_period, started_at, ends_at)
  values (p_account_type, p_account_id, v_plan.code, 'mensual', now(), now() + interval '1 month')
  on conflict (account_type, account_id, plan_code) do update set
    plan_code = excluded.plan_code, billing_period = excluded.billing_period,
    started_at = excluded.started_at, ends_at = excluded.ends_at;
  update public.promo_codes set uses_count = uses_count + 1 where id = v_promo.id;
  return jsonb_build_object('activated', true, 'plan', v_plan.name, 'ends_at', now() + interval '1 month');
end;
$function$;
