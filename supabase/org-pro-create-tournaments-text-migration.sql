-- El plan Pro de organización menciona explícitamente que puede crear torneos (Edwin, 2026-12-01).
-- Los límites no cambian: 5 torneos rápidos y 3 oficiales activos. Idempotente.
update public.plans p set features = (
  select jsonb_agg(case when x.f like '5 torneos rápidos y 3 oficiales activos%' then 'Crear torneos: hasta 5 rápidos y 3 oficiales activos, con liga o final directa' else x.f end order by x.ord)
  from jsonb_array_elements_text(p.features) with ordinality as x(f, ord)
) where p.code = 'org_pro';
