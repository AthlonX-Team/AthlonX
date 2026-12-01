-- Plan Free de organización: un solo torneo en total (Edwin, 2026-12-01). Para crear más hace falta Pro.
-- Límite nuevo "torneos_totales" (solo org_free). El Pro no lo tiene. Cuenta todos los torneos de la organización,
-- sin importar su estado, y solo al crear. Idempotente.
update public.plans set limits = limits || '{"torneos_totales": 1}'::jsonb where code = 'org_free';
update public.plans set limits = limits - 'torneos_totales' where code = 'org_pro';
update public.plans p set features = (
  select jsonb_agg(case when x.f like '1 torneo rápido activo%' then '1 torneo en total, con liga o final directa. Para crear más, mejora a Pro.' else x.f end order by x.ord)
  from jsonb_array_elements_text(p.features) with ordinality as x(f, ord)
) where p.code = 'org_free';

create or replace function public.enforce_org_tournament_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limit integer;
  v_count integer;
  v_plan text;
begin
  if new.organization_id is null or new.status = 'finished' then return new; end if;
  if tg_op = 'UPDATE' and old.organization_id is not distinct from new.organization_id
     and old.is_quick is not distinct from new.is_quick and old.status is distinct from 'finished' then
    return new;
  end if;
  v_plan := (public.platform_org_plan(new.organization_id)).name;
  -- Límite total (Free: un solo torneo en la vida de la organización). Solo cuenta al crear.
  if tg_op = 'INSERT' then
    v_limit := public.platform_org_limit(new.organization_id, 'torneos_totales');
    if v_limit is not null and (select count(*) from public.tournaments t where t.organization_id = new.organization_id) >= v_limit then
      raise exception 'El plan % de la organización permite % torneo(s) en total. Mejora a Pro para crear más.', v_plan, v_limit;
    end if;
  end if;
  if not new.is_quick and not public.platform_org_feature(new.organization_id, 'torneos_oficiales') then
    raise exception 'Los torneos oficiales no están incluidos en el plan % de la organización. Mejora a Pro para crearlos.', v_plan;
  end if;
  v_limit := public.platform_org_limit(new.organization_id, case when new.is_quick then 'torneos_rapidos' else 'torneos_oficiales' end);
  if v_limit is null then return new; end if;
  select count(*) into v_count from public.tournaments t
  where t.organization_id = new.organization_id and t.status <> 'finished'
    and t.is_quick = new.is_quick and t.id <> new.id;
  if v_count >= v_limit then
    raise exception 'El plan % de la organización permite % % activos. Finaliza uno o mejora el plan.',
      v_plan, v_limit, case when new.is_quick then 'torneos rápidos' else 'torneos oficiales' end;
  end if;
  return new;
end;
$$;
