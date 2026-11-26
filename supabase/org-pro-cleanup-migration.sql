-- Plan Pro de organización (inactivo, sin precio): se apagan Participantes (sección oculta) y planes de grupo
-- AX Club (Edwin: "por ahora no"), y se quita su texto. Pedido de Edwin, 2026-11-26. Idempotente.
update public.plans p set
  feature_flags = p.feature_flags || '{"participantes": false, "planes_grupo": false}'::jsonb,
  features = coalesce((
    select jsonb_agg(x.f order by x.ord) from jsonb_array_elements(p.features) with ordinality as x(f, ord)
    where x.f #>> '{}' not in ('Planes de grupo (AX Club)', 'Lista de participantes')
  ), '[]'::jsonb)
where p.code = 'org_pro';
